import Foundation

/// 全画面広告を表示してよいかを判定する。
///
/// 起動直後に広告を見せず，前回の表示から十分に時間を空けることで，
/// 設定ガイドを開くたびに広告で操作を止めないようにする。
struct InterstitialPolicy {
    /// この回数以上アプリを起動したユーザーにだけ表示する。
    static let minimumLaunchCount = 3
    /// 前回の表示からこの時間が経過するまで表示しない。
    static let minimumInterval: TimeInterval = 48 * 60 * 60

    struct State: Equatable {
        var launchCount: Int
        var lastShownAt: Date?
        var shownThisSession: Bool
    }

    static func shouldShow(_ state: State, now: Date) -> Bool {
        guard state.launchCount >= minimumLaunchCount, !state.shownThisSession else {
            return false
        }
        guard let lastShownAt = state.lastShownAt else {
            return true
        }
        return now.timeIntervalSince(lastShownAt) >= minimumInterval
    }
}

/// 全画面広告の表示頻度を端末内に記録する。
final class InterstitialFrequencyStore {
    private enum Keys {
        static let launchCount = "jp.yuto.campusssohelper.interstitial.launchCount"
        static let lastShownAt = "jp.yuto.campusssohelper.interstitial.lastShownAt"
    }

    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
    }

    var launchCount: Int {
        defaults.integer(forKey: Keys.launchCount)
    }

    var lastShownAt: Date? {
        defaults.object(forKey: Keys.lastShownAt) as? Date
    }

    func recordLaunch() {
        defaults.set(launchCount + 1, forKey: Keys.launchCount)
    }

    func recordShown(at date: Date = Date()) {
        defaults.set(date, forKey: Keys.lastShownAt)
    }

    /// テストで記録を消すためのメソッド。
    func reset() {
        defaults.removeObject(forKey: Keys.launchCount)
        defaults.removeObject(forKey: Keys.lastShownAt)
    }
}
