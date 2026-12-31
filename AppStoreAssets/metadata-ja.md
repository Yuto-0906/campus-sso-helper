# WasePlus App Store Metadata（日本語）

## App Information

- App名: WasePlus｜Safari拡張
- サブタイトル: 時間割とログイン
- プライマリカテゴリ: ユーティリティ
- セカンダリカテゴリ: 仕事効率化
- コンテンツ権利: 第三者サービスへアクセスする
- 年齢制限指定: 4+
- Copyright: 2026 Yuto Gemma
- Bundle ID: `jp.yuto.campusssohelper`
- SKU: `campus-sso-helper-ios`

## URLs

- サポートURL: https://yuto-0906.github.io/campus-sso-helper/
- マーケティングURL: https://yuto-0906.github.io/campus-sso-helper/
- プライバシーポリシーURL: https://yuto-0906.github.io/campus-sso-helper/privacy.html

## Promotional Text

Waseda Moodleへのログインを自動化し、履修科目の時間割をSafariに表示する拡張機能です。シラバスから曜日・時限・教室も取り込みます。

## Description

いつものWaseda Moodleを、もう少し使いやすく。WasePlus（ワセプラス）は、ログインの手間を減らし、履修科目の時間割をMoodle上に表示するiPhone・iPad向けの非公式Safari機能拡張です。

主な機能

・Waseda Moodleのログイン画面からMicrosoftサインインへ自動で移動
・登録した大学メールアドレスとパスワードを自動入力
・サインイン後にWaseda Moodleへ自動で戻る
・多要素認証や追加確認が出たときは自動で止まる
・履修科目とシラバスを読み込み、曜日・時限・教室入りの時間割を表示
・学期の切り替え、曜日・時限の手動修正、科目ごとのメモ・色分け、予定の追加

アプリを開き直しても前回の学期と時間割がそのまま残るため、授業前でもすぐ教室を確認できます。シラバスから取れなかった科目も手動で配置できます。

Better Waseda Moodleについて

時間割の科目取得やシラバス検索の仕組みは、mkihr-ojisan氏のBetter Waseda Moodle（MIT License）を参考にiOS向けに実装しています。アプリ内の「オープンソースライセンス」に作者名、参照先、ライセンス全文を掲載しています。
参照先：https://github.com/mkihr-ojisan/better-waseda-moodle

プライバシー

パスワードはiOSのキーチェーンに保存し、端末のロック解除中にMicrosoftのサインイン画面へ入力するときだけ使います。メールアドレスや時間割データは端末内のSafari拡張領域に保存し、開発者のサーバーには送りません。履修科目の検索には早稲田大学のWebシラバスを利用します。アプリ本体の画面にはGoogle AdMobの広告が表示されますが、買い切りのアプリ内課金で非表示にできます。App Tracking Transparencyによる追跡許可は求めず、IDFAを使ったトラッキングや行動分析SDKも使っていません。詳しくはプライバシーポリシーをご覧ください。

ご注意

利用には早稲田大学から発行された有効なアカウントが必要です。WasePlusは早稲田大学、Moodle Pty Ltd、Microsoftの公式アプリではなく、これらの組織による承認・後援を示すものではありません。

## Keywords

SSO,Safari,機能拡張,ログイン,大学,学生,時間割,シラバス,学習支援,自動入力,Microsoft

## What's New 2.2.1

- 初期設定の手順に、iPhoneの実際の設定画面を使ったスクリーンショットを追加しました。
- アプリ本体、Safariポップアップ、時間割編集画面のレイアウトと説明文を見直しました。
- 時間割のサンプル画面を削除し、設定画面をすっきりさせました。
- バナー広告の背景色と再取得時の動作を改善しました。

## Review Notes

WasePlus is an unofficial Safari Web Extension that assists a user-controlled sign-in flow from Waseda Moodle to Microsoft SSO.

Important security details:
- The extension requests access to `wsdmoodle.waseda.jp`, `login.microsoftonline.com`, and `www.wsl.waseda.jp/syllabus/*`.
- The syllabus host is used to look up course codes and titles and retrieve timetable details after sign-in.
- Passwords are stored in the iOS Keychain using kSecAttrAccessibleWhenUnlockedThisDeviceOnly. The email address and timetable preferences remain in local extension storage. Credentials are never sent to the developer.
- The password is inserted only into the Microsoft-hosted password field during a user-initiated login flow.
- MFA, consent, password-change, and other additional-verification screens are never bypassed.
- The containing app displays ads from Google AdMob (banner ads in a fixed 320x50 size at the bottom of the screen, and occasionally an interstitial ad after a page transition). Ads are not shown inside the Safari web extension. The interstitial frequency is limited by launch count, elapsed time, and a per-session cap.
- The containing app offers a one-time, non-consumable in-app purchase ("Remove Ads", product ID: `jp.yuto.campusssohelper.removeads`) that hides all ads. A "Restore Purchases" button is available. The purchase can be tested in the App Store sandbox.
- Google AdMob and the Google User Messaging Platform (UMP) SDK are used for advertising and consent management. The app does not request App Tracking Transparency permission and does not use the advertising identifier (IDFA) for tracking. Purchases are processed by Apple; the developer does not receive payment information.
- The app's privacy policy explains advertising, consent, and the in-app purchase.

The live flow requires an active account issued by Waseda University. Such credentials cannot be shared with App Review. The containing app includes step-by-step screenshots showing how to enable the Safari extension and save credentials. Please contact the developer through App Store Connect if additional review material is required.

This app is not affiliated with or endorsed by Waseda University, Moodle Pty Ltd, or Microsoft.

Changes from version 2.2.0:
- Added step-by-step setup screenshots in the containing app.
- Removed the in-app timetable sample page to keep the containing app focused on setup and settings.
- Improved the layout and typography of the containing app, extension popup, and timetable editor (stacked form fields for narrow screens, consistent iOS toggle switches, and refined copy).
- Improved banner ad background matching, separator styling, and retry/foreground recovery when an ad fails to load.

## App Privacy

App Store Connectの「アプリのプライバシー」では，次の内容で回答する。AdMobの設定や配信地域によって申告内容が変わる可能性があるため，提出前にGoogleの最新の開示ガイドを確認する。

- 広告の有無: あり（Google AdMob。広告を表示するのはアプリ本体の設定ガイド画面のみ）
- トラッキング: App Store Connectの質問には，Googleのデータ開示ガイドとAdMobの設定を確認して回答する。本アプリはApp Tracking Transparencyを実装せず，IDFAによるトラッキングを行わない。
- 広告配信事業者によるデータ収集: 広告の配信・測定・不正防止のため，端末の識別子，使用状況データ，診断情報などがGoogleによって取得される場合がある。App Storeの定義に従い，「サードパーティ広告」を目的とするデータ収集として申告する。具体的な項目はGoogleの「App Storeのプライバシーデータ開示ガイド」に従う。
- アプリ内課金: 買い切りの非消耗型課金（プロダクトID：`jp.yuto.campusssohelper.removeads`）。支払い情報はAppleが処理し，開発者は取得しない。

端末上でのみ処理され，開発者が取得しないデータ:

- 大学メールアドレス
- パスワード
- 自動ログインの設定
- ログイン処理中であることを示す一時的な時刻情報
- Moodleの利用者IDと科目IDに対応する時間割，メモ，シラバスキー
- 全画面広告の表示頻度を判定するための起動回数と最終表示日時

## Export Compliance

- 独自または非免除の暗号化: なし
- HTTPS/TLSおよびOSが提供する標準暗号化のみ
- `ITSAppUsesNonExemptEncryption = NO`
