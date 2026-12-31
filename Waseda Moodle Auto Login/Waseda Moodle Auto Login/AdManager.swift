import Combine
import Foundation
import GoogleMobileAds
import OSLog
import UIKit
import UserMessagingPlatform

/// 本体アプリに表示する広告を管理する。
///
/// 広告を出すのは設定ガイドを表示する本体アプリだけであり，Safari機能拡張の
/// ページ内には広告を出さない。
@MainActor
final class AdManager: NSObject {
    /// バナー広告の高さ。320x50の固定サイズを使い，これより大きくしない。
    static let bannerHeight: CGFloat = 50
    /// バナーの読み込みに失敗したとき，再試行するまでの秒数。使い切ったら次の起動まで再試行しない。
    private static let bannerRetryDelays: [TimeInterval] = [30, 60, 120, 300]

    private let logger = Logger(subsystem: "jp.yuto.campusssohelper", category: "ads")

    /// バナーを表示または非表示に切り替えるときに呼ぶ。
    var onBannerVisibilityChanged: ((Bool) -> Void)?
    /// 広告のプライバシー設定ボタンを表示するかを通知する。
    var onPrivacyOptionsChanged: ((Bool) -> Void)?

    private let purchaseManager: PurchaseManager
    private let frequencyStore: InterstitialFrequencyStore
    private var cancellables = Set<AnyCancellable>()

    private weak var hostViewController: UIViewController?
    private weak var bannerContainerView: UIView?

    private var bannerView: BannerView?
    private var bannerRetryTask: Task<Void, Never>?
    private var bannerRetryCount = 0
    private var interstitialAd: InterstitialAd?
    private var isLoadingInterstitial = false
    private var isPresentingInterstitial = false
    private var didBeginAdSetup = false
    private var didGatherConsent = false
    private var didStartMobileAds = false
    private var shownThisSession = false

    init(
        purchaseManager: PurchaseManager,
        frequencyStore: InterstitialFrequencyStore = InterstitialFrequencyStore()
    ) {
        self.purchaseManager = purchaseManager
        self.frequencyStore = frequencyStore
        super.init()

        purchaseManager.$isAdFree
            .removeDuplicates()
            .receive(on: RunLoop.main)
            .sink { [weak self] isAdFree in
                self?.adFreeStateDidChange(isAdFree)
            }
            .store(in: &cancellables)

        purchaseManager.$hasResolvedEntitlement
            .removeDuplicates()
            .receive(on: RunLoop.main)
            .sink { [weak self] resolved in
                guard resolved else { return }
                self?.beginAdSetupIfPossible()
            }
            .store(in: &cancellables)

        NotificationCenter.default.publisher(for: UIApplication.willEnterForegroundNotification)
            .receive(on: RunLoop.main)
            .sink { [weak self] _ in
                self?.handleForegroundReturn()
            }
            .store(in: &cancellables)
    }

    func start(from viewController: UIViewController, bannerContainer: UIView) {
        hostViewController = viewController
        bannerContainerView = bannerContainer
        beginAdSetupIfPossible()
    }

    /// 広告のプライバシー設定ボタンを表示する必要があるか。
    var isPrivacyOptionsRequired: Bool {
        didGatherConsent
            && !purchaseManager.isAdFree
            && ConsentInformation.shared.privacyOptionsRequirementStatus == .required
    }

    /// ページ遷移が完了したときに呼ぶ。表示条件を満たす場合だけ全画面広告を出す。
    func interstitialOpportunityDidArrive() {
        guard didGatherConsent,
              !purchaseManager.isAdFree,
              ConsentInformation.shared.canRequestAds,
              !isPresentingInterstitial,
              let viewController = hostViewController,
              let ad = interstitialAd else {
            return
        }

        let state = InterstitialPolicy.State(
            launchCount: frequencyStore.launchCount,
            lastShownAt: frequencyStore.lastShownAt,
            shownThisSession: shownThisSession
        )
        guard InterstitialPolicy.shouldShow(state, now: Date()) else { return }

        isPresentingInterstitial = true
        interstitialAd = nil
        ad.present(from: viewController)
    }

    func presentPrivacyOptions(from viewController: UIViewController) {
        guard didGatherConsent else { return }
        Task { [weak self] in
            do {
                try await ConsentForm.presentPrivacyOptionsForm(from: viewController)
            } catch {
                // フォームを表示できなかった場合も状態だけ更新する。
            }
            self?.refreshAdsAfterPrivacyChange()
        }
    }

    private func beginAdSetupIfPossible() {
        guard !didBeginAdSetup,
              purchaseManager.hasResolvedEntitlement,
              !purchaseManager.isAdFree,
              AdConfiguration.isConfigured,
              let viewController = hostViewController else {
            return
        }
        didBeginAdSetup = true
        Task { [weak self] in
            await self?.gatherConsentAndStartAds(from: viewController)
        }
    }

    private func gatherConsentAndStartAds(from viewController: UIViewController) async {
        let parameters = RequestParameters()
        do {
            try await requestConsentInfoUpdate(parameters: parameters)
        } catch {
            // 更新に失敗しても，前回保存された同意状態を使って続行する。
            logFailure("consent update", error)
        }
        do {
            try await ConsentForm.loadAndPresentIfRequired(from: viewController)
        } catch {
            // フォームを表示できなくても，広告をリクエストできる場合は続行する。
            logFailure("consent form", error)
        }
        didGatherConsent = true
        logger.notice("""
            consent gathered: canRequestAds=\(ConsentInformation.shared.canRequestAds, privacy: .public) \
            status=\(ConsentInformation.shared.consentStatus.rawValue, privacy: .public) \
            testAds=\(AdConfiguration.usesTestAds, privacy: .public)
            """)
        notifyPrivacyOptionsAvailability()
        startAdsIfNeeded()
    }

    private func requestConsentInfoUpdate(parameters: RequestParameters) async throws {
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            ConsentInformation.shared.requestConsentInfoUpdate(with: parameters) { error in
                if let error = error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume()
                }
            }
        }
    }

    private func startAdsIfNeeded() {
        guard didGatherConsent,
              !purchaseManager.isAdFree,
              ConsentInformation.shared.canRequestAds,
              AdConfiguration.isConfigured else {
            return
        }
        if !didStartMobileAds {
            didStartMobileAds = true
            MobileAds.shared.start()
        }
        loadBannerIfNeeded()
        loadInterstitialIfNeeded()
    }

    private func loadBannerIfNeeded() {
        guard bannerView == nil,
              bannerRetryTask == nil,
              !purchaseManager.isAdFree,
              let viewController = hostViewController,
              let bannerContainer = bannerContainerView else {
            return
        }

        let banner = BannerView(adSize: AdSizeBanner)
        banner.adUnitID = AdConfiguration.bannerUnitID
        banner.rootViewController = viewController
        banner.delegate = self
        banner.translatesAutoresizingMaskIntoConstraints = false
        bannerContainer.addSubview(banner)
        NSLayoutConstraint.activate([
            banner.centerXAnchor.constraint(equalTo: bannerContainer.centerXAnchor),
            banner.bottomAnchor.constraint(equalTo: bannerContainer.safeAreaLayoutGuide.bottomAnchor)
        ])
        bannerView = banner
        banner.load(Request())
    }

    private func loadInterstitialIfNeeded() {
        guard interstitialAd == nil, !isLoadingInterstitial, !purchaseManager.isAdFree else {
            return
        }
        isLoadingInterstitial = true
        Task { [weak self] in
            do {
                let ad = try await InterstitialAd.load(
                    with: AdConfiguration.interstitialUnitID,
                    request: Request()
                )
                guard let self = self else { return }
                self.isLoadingInterstitial = false
                guard !self.purchaseManager.isAdFree else {
                    ad.fullScreenContentDelegate = nil
                    return
                }
                ad.fullScreenContentDelegate = self
                self.interstitialAd = ad
                self.logger.notice("interstitial loaded")
            } catch {
                self?.logFailure("interstitial load", error)
                self?.isLoadingInterstitial = false
            }
        }
    }

    private func handleForegroundReturn() {
        guard didGatherConsent,
              !purchaseManager.isAdFree,
              ConsentInformation.shared.canRequestAds,
              AdConfiguration.isConfigured else {
            return
        }
        if bannerView == nil, bannerRetryTask == nil {
            bannerRetryCount = 0
            loadBannerIfNeeded()
        }
        loadInterstitialIfNeeded()
    }

    /// 失敗したバナーを，間隔を空けて読み込み直す。
    private func scheduleBannerRetry() {
        guard bannerRetryTask == nil, bannerRetryCount < Self.bannerRetryDelays.count else { return }
        let delay = Self.bannerRetryDelays[bannerRetryCount]
        bannerRetryCount += 1
        logger.notice("banner retry in \(Int(delay), privacy: .public)s")
        bannerRetryTask = Task { [weak self] in
            try? await Task.sleep(nanoseconds: UInt64(delay * 1_000_000_000))
            guard !Task.isCancelled, let self = self else { return }
            self.bannerRetryTask = nil
            guard ConsentInformation.shared.canRequestAds else { return }
            self.loadBannerIfNeeded()
        }
    }

    private func logFailure(_ operation: String, _ error: Error) {
        let error = error as NSError
        logger.error("""
            \(operation, privacy: .public) failed: \(error.domain, privacy: .public) \
            code=\(error.code, privacy: .public) \(error.localizedDescription, privacy: .public)
            """)
    }

    private func removeBanner() {
        bannerRetryTask?.cancel()
        bannerRetryTask = nil
        guard let banner = bannerView else { return }
        banner.delegate = nil
        banner.removeFromSuperview()
        bannerView = nil
    }

    private func removeInterstitial() {
        interstitialAd?.fullScreenContentDelegate = nil
        interstitialAd = nil
    }

    private func adFreeStateDidChange(_ isAdFree: Bool) {
        if isAdFree {
            removeBanner()
            removeInterstitial()
            onBannerVisibilityChanged?(false)
            notifyPrivacyOptionsAvailability()
            return
        }
        if didGatherConsent {
            startAdsIfNeeded()
        } else {
            beginAdSetupIfPossible()
        }
        notifyPrivacyOptionsAvailability()
    }

    private func refreshAdsAfterPrivacyChange() {
        if !purchaseManager.isAdFree, ConsentInformation.shared.canRequestAds {
            startAdsIfNeeded()
        } else if !purchaseManager.isAdFree {
            removeBanner()
            removeInterstitial()
            onBannerVisibilityChanged?(false)
        }
        notifyPrivacyOptionsAvailability()
    }

    private func notifyPrivacyOptionsAvailability() {
        onPrivacyOptionsChanged?(isPrivacyOptionsRequired)
    }
}

extension AdManager: BannerViewDelegate, FullScreenContentDelegate {
    func bannerViewDidReceiveAd(_ bannerView: BannerView) {
        guard !purchaseManager.isAdFree, bannerView === self.bannerView else { return }
        bannerRetryCount = 0
        logger.notice("banner loaded")
        onBannerVisibilityChanged?(true)
    }

    func bannerView(_ bannerView: BannerView, didFailToReceiveAdWithError error: Error) {
        guard bannerView === self.bannerView else { return }
        logFailure("banner load", error)
        removeBanner()
        onBannerVisibilityChanged?(false)
        scheduleBannerRetry()
    }

    func adWillPresentFullScreenContent(_ ad: FullScreenPresentingAd) {
        shownThisSession = true
        frequencyStore.recordShown(at: Date())
    }

    func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) {
        isPresentingInterstitial = false
        loadInterstitialIfNeeded()
    }

    func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        logFailure("interstitial presentation", error)
        isPresentingInterstitial = false
        loadInterstitialIfNeeded()
    }
}
