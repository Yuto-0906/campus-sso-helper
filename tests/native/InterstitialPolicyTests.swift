import Foundation

@main
struct InterstitialPolicyTests {
    static func main() throws {
        func expect(_ condition: Bool, _ message: String) {
            precondition(condition, message)
        }

        let now = Date(timeIntervalSince1970: 1_800_000_000)

        // 初回・2回目の起動では表示しない。
        expect(!InterstitialPolicy.shouldShow(
            .init(launchCount: 1, lastShownAt: nil, shownThisSession: false), now: now),
            "初回起動では表示しない")
        expect(!InterstitialPolicy.shouldShow(
            .init(launchCount: 2, lastShownAt: nil, shownThisSession: false), now: now),
            "2回目の起動では表示しない")

        // 3回目以降，未表示なら1回だけ表示できる。
        expect(InterstitialPolicy.shouldShow(
            .init(launchCount: 3, lastShownAt: nil, shownThisSession: false), now: now),
            "3回目の起動で表示する")
        expect(!InterstitialPolicy.shouldShow(
            .init(launchCount: 3, lastShownAt: nil, shownThisSession: true), now: now),
            "同じ起動では2回表示しない")

        // 前回から48時間未満は表示しない。
        expect(!InterstitialPolicy.shouldShow(
            .init(launchCount: 4, lastShownAt: now.addingTimeInterval(-47 * 60 * 60), shownThisSession: false),
            now: now),
            "48時間未満は表示しない")
        expect(InterstitialPolicy.shouldShow(
            .init(launchCount: 4, lastShownAt: now.addingTimeInterval(-48 * 60 * 60), shownThisSession: false),
            now: now),
            "48時間ちょうどで表示する")
        expect(InterstitialPolicy.shouldShow(
            .init(launchCount: 4, lastShownAt: now.addingTimeInterval(-49 * 60 * 60), shownThisSession: false),
            now: now),
            "48時間超過で表示する")
        expect(!InterstitialPolicy.shouldShow(
            .init(launchCount: 4, lastShownAt: now.addingTimeInterval(60 * 60), shownThisSession: false),
            now: now),
            "未来の記録では表示しない")

        // 端末内の記録。
        let suiteName = "jp.yuto.campusssohelper.tests.\(UUID().uuidString)"
        guard let defaults = UserDefaults(suiteName: suiteName) else {
            fatalError("テスト用のUserDefaultsを作成できない")
        }
        defaults.removePersistentDomain(forName: suiteName)
        defer { defaults.removePersistentDomain(forName: suiteName) }

        let store = InterstitialFrequencyStore(defaults: defaults)
        expect(store.launchCount == 0, "初期の起動回数は0")
        expect(store.lastShownAt == nil, "初期の最終表示日時はない")
        store.recordLaunch()
        store.recordLaunch()
        store.recordLaunch()
        expect(store.launchCount == 3, "起動回数を記録する")
        store.recordShown(at: now)
        guard let saved = store.lastShownAt else {
            preconditionFailure("最終表示日時を保存する")
        }
        expect(abs(saved.timeIntervalSince(now)) < 0.001, "最終表示日時を保存する")
        store.reset()
        expect(store.launchCount == 0, "resetで起動回数を消す")
        expect(store.lastShownAt == nil, "resetで最終表示日時を消す")

        // AdMobのID検証。プレースホルダーのまま広告SDKを初期化しないための判定。
        expect(AdConfiguration.isValidAppID("ca-app-pub-3940256099942544~1458002511"),
               "Googleのテスト用アプリIDは有効")
        expect(!AdConfiguration.isValidAppID("REPLACE_WITH_YOUR_ADMOB_APP_ID"),
               "プレースホルダーのアプリIDは無効")
        expect(!AdConfiguration.isValidAppID(""), "空のアプリIDは無効")
        expect(!AdConfiguration.isValidAppID("ca-app-pub-123~456"), "桁数不足のアプリIDは無効")
        expect(AdConfiguration.isValidUnitID("ca-app-pub-3940256099942544/2934735716"),
               "テスト用バナー広告ユニットIDは有効")
        expect(AdConfiguration.isValidUnitID("ca-app-pub-3940256099942544/4411468910"),
               "テスト用インタースティシャル広告ユニットIDは有効")
        expect(!AdConfiguration.isValidUnitID("REPLACE_WITH_YOUR_BANNER_AD_UNIT_ID"),
               "プレースホルダーの広告ユニットIDは無効")

        print("PASS: interstitial frequency policy, frequency store and AdMob configuration validation")
    }
}
