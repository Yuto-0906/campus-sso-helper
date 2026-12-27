import Foundation

/// AdMobの設定値と，広告を有効にしてよいかの判定をまとめる。
///
/// 本番のIDが設定されるまでは広告SDKを初期化しない。
enum AdConfiguration {
    /// Googleが公開しているiOS用のテスト用アプリID。
    static let testAppID = "ca-app-pub-3940256099942544~1458002511"
    /// Googleが公開しているテスト用バナー広告ユニットID（320x50）。
    static let testBannerUnitID = "ca-app-pub-3940256099942544/2934735716"
    /// Googleが公開しているテスト用インタースティシャル広告ユニットID。
    static let testInterstitialUnitID = "ca-app-pub-3940256099942544/4411468910"

    /// 本番のバナー広告ユニットID（320x50のバナー広告ユニット）。
    static let productionBannerUnitID = "ca-app-pub-5465744107443980/9242467444"
    /// 本番のインタースティシャル広告ユニットID。
    static let productionInterstitialUnitID = "ca-app-pub-5465744107443980/6559777018"

    /// `Info.plist` の `GADApplicationIdentifier` に設定されたAdMobアプリID。
    static var appID: String {
        let value = Bundle.main.object(forInfoDictionaryKey: "GADApplicationIdentifier") as? String
        return value?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    }

    /// テスト用の広告ユニットを使うか。
    /// 開発版は既定でテスト広告を使い，`--production-ads` を付けて起動したときだけ本番のIDを使う。
    static var usesTestAds: Bool {
        #if DEBUG
        if !ProcessInfo.processInfo.arguments.contains("--production-ads") { return true }
        #endif
        return appID == testAppID
    }

    /// AdMobアプリIDと本番広告ユニットIDが有効な形式か。
    /// テスト用アプリIDのときは，テスト用広告ユニットIDを使うため本番IDは不要。
    static var isConfigured: Bool {
        guard isValidAppID(appID) else { return false }
        if usesTestAds { return true }
        return isValidUnitID(productionBannerUnitID) && isValidUnitID(productionInterstitialUnitID)
    }

    static var bannerUnitID: String {
        usesTestAds ? testBannerUnitID : productionBannerUnitID
    }

    static var interstitialUnitID: String {
        usesTestAds ? testInterstitialUnitID : productionInterstitialUnitID
    }

    /// 例: `ca-app-pub-3940256099942544~1458002511`
    static func isValidAppID(_ value: String) -> Bool {
        matches(value, pattern: #"^ca-app-pub-[0-9]{16}~[0-9A-Za-z]{10}$"#)
    }

    /// 例: `ca-app-pub-3940256099942544/2934735716`
    static func isValidUnitID(_ value: String) -> Bool {
        matches(value, pattern: #"^ca-app-pub-[0-9]{16}/[0-9A-Za-z]{10}$"#)
    }

    private static func matches(_ value: String, pattern: String) -> Bool {
        value.range(of: pattern, options: .regularExpression) != nil
    }
}
