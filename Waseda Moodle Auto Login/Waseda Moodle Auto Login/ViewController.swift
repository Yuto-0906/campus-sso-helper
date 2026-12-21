//
//  ViewController.swift
//  Waseda Moodle Auto Login
//
//  Created by 源間悠翔 on 2026/07/17.
//

import Combine
import UIKit
import SafariServices
import WebKit

class ViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {

    @IBOutlet var webView: WKWebView!

    private let extensionBundleIdentifier = "jp.yuto.campusssohelper.Extension"
    private let purchaseManager = PurchaseManager()
    private lazy var adManager = AdManager(purchaseManager: purchaseManager)
    private let bannerHostView = UIView()
    private var bannerHeightConstraint: NSLayoutConstraint?
    private var cancellables = Set<AnyCancellable>()
    private var didFinishInitialNavigation = false

    override func viewDidLoad() {
        super.viewDidLoad()

        self.webView.navigationDelegate = self
        self.webView.scrollView.isScrollEnabled = true

        self.webView.configuration.userContentController.add(self, name: "controller")

        configureBannerLayout()
        observePurchaseState()
        configureAdvertising()

        let startURL = ProcessInfo.processInfo.arguments.contains("--timetable-sample")
            ? Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "demo")!
            : Bundle.main.url(forResource: "Main", withExtension: "html")!
        self.webView.loadFileURL(startURL, allowingReadAccessTo: Bundle.main.resourceURL!)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        updateBannerHeight()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let supportsDirectSettings: Bool
        if #available(iOS 26.2, *) {
            supportsDirectSettings = true
        } else {
            supportsDirectSettings = false
        }

        let script = "document.documentElement.dataset.directSettings = '\(supportsDirectSettings ? "true" : "false")';"
        webView.evaluateJavaScript(script)

        syncPurchaseUI()
        updateAdPrivacyLink(isRequired: adManager.isPrivacyOptionsRequired)
        updatePurchaseBusy(purchaseManager.isBusy)

        if didFinishInitialNavigation {
            adManager.interstitialOpportunityDidArrive()
        } else {
            didFinishInitialNavigation = true
        }

        #if DEBUG
        // 実機検証で購入セクションを直接開く。App Store向けビルドには含まれない。
        // スクロール位置のリセットを避けるため，ページ先頭へ移動して表示する。
        if ProcessInfo.processInfo.arguments.contains("--open-purchase") {
            webView.evaluateJavaScript("""
            setTimeout(() => {
                const section = document.getElementById('purchase-section');
                const main = section && section.parentElement;
                if (section && main) main.prepend(section);
            }, 600);
            """)
        }

        // CI operates the real offline sample. This hook is absent from App Store builds.
        if let url = webView.url, url.isFileURL,
           url.deletingLastPathComponent().lastPathComponent == "demo",
           let captureScript = ProcessInfo.processInfo.environment["CSH_STORE_PREVIEW_SCRIPT"] {
            webView.evaluateJavaScript(captureScript)
        }
        #endif
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url,
              url.scheme == "campus-sso-helper" else {
            decisionHandler(.allow)
            return
        }

        decisionHandler(.cancel)

        switch url.host {
        case "extension-settings":
            openExtensionSettings()
        case "app-settings":
            openAppSettings()
        case "remove-ads":
            purchaseAdFree()
        case "restore-purchase":
            restorePurchase()
        case "ad-privacy-options":
            adManager.presentPrivacyOptions(from: self)
        default:
            updateStatus("この操作を開けませんでした。", isError: true)
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        #if DEBUG
        if ProcessInfo.processInfo.environment["CSH_STORE_PREVIEW_SCRIPT"] != nil,
           let event = message.body as? String,
           event.hasPrefix("STORE_PREVIEW:") {
            FileHandle.standardOutput.write(Data((event + "\n").utf8))
        }
        #endif
    }

    private func configureBannerLayout() {
        bannerHostView.translatesAutoresizingMaskIntoConstraints = false
        bannerHostView.clipsToBounds = true
        bannerHostView.backgroundColor = .systemBackground
        bannerHostView.isHidden = true
        view.addSubview(bannerHostView)

        webView.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: bannerHostView.topAnchor),
            bannerHostView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            bannerHostView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            bannerHostView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])

        let heightConstraint = bannerHostView.heightAnchor.constraint(equalToConstant: 0)
        heightConstraint.isActive = true
        bannerHeightConstraint = heightConstraint
    }

    private func observePurchaseState() {
        purchaseManager.$isAdFree
            .receive(on: RunLoop.main)
            .sink { [weak self] _ in
                self?.syncPurchaseUI()
            }
            .store(in: &cancellables)

        purchaseManager.$displayPrice
            .receive(on: RunLoop.main)
            .sink { [weak self] _ in
                self?.syncPurchaseUI()
            }
            .store(in: &cancellables)

        purchaseManager.$isBusy
            .receive(on: RunLoop.main)
            .sink { [weak self] busy in
                self?.updatePurchaseBusy(busy)
            }
            .store(in: &cancellables)
    }

    private func configureAdvertising() {
        adManager.onBannerVisibilityChanged = { [weak self] visible in
            self?.setBannerVisible(visible)
        }
        adManager.onPrivacyOptionsChanged = { [weak self] required in
            self?.updateAdPrivacyLink(isRequired: required)
        }
        purchaseManager.start()
        adManager.start(from: self, bannerContainer: bannerHostView)
    }

    private func updateBannerHeight() {
        guard let heightConstraint = bannerHeightConstraint else { return }
        let height: CGFloat = bannerHostView.isHidden
            ? 0
            : AdManager.bannerHeight + view.safeAreaInsets.bottom
        if heightConstraint.constant != height {
            heightConstraint.constant = height
        }
    }

    private func setBannerVisible(_ visible: Bool) {
        if bannerHostView.isHidden == !visible { return }
        bannerHostView.isHidden = !visible
        updateBannerHeight()
        view.layoutIfNeeded()
    }

    private func purchaseAdFree() {
        guard !purchaseManager.isBusy else { return }
        Task { [weak self] in
            guard let self = self else { return }
            self.setPurchaseStatus("購入画面を開いています…")
            let outcome = await self.purchaseManager.purchase()
            switch outcome {
            case .purchased:
                self.setPurchaseStatus("広告を非表示にしました。")
            case .cancelled:
                self.setPurchaseStatus("")
            case .pending:
                self.setPurchaseStatus("購入は承認待ちです。承認が完了すると広告が非表示になります。")
            case .unavailable:
                self.setPurchaseStatus("現在この購入を利用できません。App Storeでアプリの購入が制限されていないか確認してください。", isError: true)
            case .failed(let message):
                self.setPurchaseStatus(message, isError: true)
            }
        }
    }

    private func restorePurchase() {
        guard !purchaseManager.isBusy else { return }
        Task { [weak self] in
            guard let self = self else { return }
            self.setPurchaseStatus("購入を確認しています…")
            let outcome = await self.purchaseManager.restore()
            switch outcome {
            case .restored(let adFree):
                if adFree {
                    self.setPurchaseStatus("購入を復元し，広告を非表示にしました。")
                } else {
                    self.setPurchaseStatus("復元できる購入が見つかりませんでした。")
                }
            case .cancelled:
                self.setPurchaseStatus("")
            case .failed(let message):
                self.setPurchaseStatus(message, isError: true)
            }
        }
    }

    private func syncPurchaseUI() {
        guard webView.url != nil else { return }
        let adFree = purchaseManager.isAdFree ? "true" : "false"
        let price = javaScriptStringLiteral(purchaseManager.displayPrice ?? "")
        let script = """
        (() => {
            const section = document.getElementById('purchase-section');
            if (!section) return;
            const adFree = \(adFree);
            section.dataset.adFree = adFree ? 'true' : 'false';
            const price = document.getElementById('purchase-price');
            if (price) price.textContent = \(price);
            const owned = document.getElementById('purchase-owned');
            if (owned) owned.hidden = !adFree;
            const buy = document.getElementById('purchase-button');
            if (buy) buy.hidden = adFree;
            const restore = document.getElementById('restore-button');
            if (restore) restore.hidden = adFree;
        })();
        """
        webView.evaluateJavaScript(script)
    }

    private func updatePurchaseBusy(_ busy: Bool) {
        guard webView.url != nil else { return }
        let value = busy ? "true" : "false"
        let script = """
        (() => {
            const section = document.getElementById('purchase-section');
            if (section) section.dataset.busy = '\(value)';
        })();
        """
        webView.evaluateJavaScript(script)
    }

    private func updateAdPrivacyLink(isRequired: Bool) {
        guard webView.url != nil else { return }
        let hidden = isRequired ? "false" : "true"
        let script = """
        (() => {
            const button = document.getElementById('ad-privacy-button');
            if (button) button.hidden = \(hidden);
        })();
        """
        webView.evaluateJavaScript(script)
    }

    private func openExtensionSettings() {
        if #available(iOS 26.2, *) {
            SFSafariSettings.openExtensionsSettings(
                forIdentifiers: [extensionBundleIdentifier]
            ) { [weak self] error in
                guard let error else { return }
                DispatchQueue.main.async {
                    self?.updateStatus("Safari機能拡張の設定を開けなかったため，アプリ設定を開きます。", isError: true)
                    self?.openAppSettings()
                }
            }
        } else {
            updateStatus("このiOSではアプリ設定が開きます。画面の手順に沿ってSafariの機能拡張へ進んでください。")
            openAppSettings()
        }
    }

    private func openAppSettings() {
        guard let url = URL(string: UIApplication.openSettingsURLString) else {
            updateStatus("設定画面を開けませんでした。", isError: true)
            return
        }

        UIApplication.shared.open(url, options: [:]) { [weak self] success in
            if !success {
                self?.updateStatus("設定画面を開けませんでした。", isError: true)
            }
        }
    }

    private func updateStatus(_ message: String, isError: Bool = false) {
        setStatus(message, elementID: "action-status", isError: isError)
    }

    private func setPurchaseStatus(_ message: String, isError: Bool = false) {
        setStatus(message, elementID: "purchase-status", isError: isError)
    }

    private func setStatus(_ message: String, elementID: String, isError: Bool) {
        let encodedElementID = javaScriptStringLiteral(elementID)
        let encodedMessage = javaScriptStringLiteral(message)
        let script = """
        (() => {
            const element = document.getElementById(\(encodedElementID));
            if (!element) return;
            element.textContent = \(encodedMessage);
            element.classList.toggle('error', \(isError ? "true" : "false"));
        })();
        """
        webView.evaluateJavaScript(script)
    }

    private func javaScriptStringLiteral(_ value: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: [value]),
              let arrayLiteral = String(data: data, encoding: .utf8),
              arrayLiteral.hasPrefix("["), arrayLiteral.hasSuffix("]") else {
            return "\"\""
        }
        return String(arrayLiteral.dropFirst().dropLast())
    }

}
