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

SafariのWaseda Moodleでログインを補助し、時間割をそのまま表示できる拡張機能です。広告なし・データ未収集で安心。

## Description

いつものWaseda Moodleを、もう少し使いやすく。WasePlus（ワセプラス）は、ログイン時の面倒な画面遷移を減らし、履修科目の時間割をMoodle上に表示するiPhone・iPad向けの非公式Safari機能拡張です。

広告はなく、すべての機能を無料で使えます。メールアドレスやパスワードを登録しないままでも画面スキップと時間割表示が動作し、毎回パスワード入力を省きたい場合だけ任意で端末内Keychainに保存して自動入力できます。

主な機能

・Waseda Moodleのログイン画面からMicrosoftサインインへ自動で移動
・アカウント選択画面で早稲田アカウントを自動選択し、「サインインの状態を維持しますか？」をスキップ
・任意でログイン情報を保存すると、メール・パスワード入力まで自動で補助
・履修科目とシラバスを読み込み、曜日・時限・教室入りの時間割を表示
・学期の切り替え、曜日・時限の手動修正、科目ごとのメモ・色分け、予定の追加

アプリを開き直しても前回の学期と時間割がそのまま残るため、授業前でもすぐ教室を確認できます。シラバスから取れなかった科目も手動で配置できます。

Better Waseda Moodleについて

時間割の科目取得やシラバス検索の仕組みは、mkihr-ojisan氏のBetter Waseda Moodle（MIT License）を参考にiOS向けに実装しています。アプリ内の「オープンソースライセンス」に作者名、参照先、ライセンス全文を掲載しています。
参照先：https://github.com/mkihr-ojisan/better-waseda-moodle

プライバシーと安全性

WasePlusは開発者のサーバーへ一切データを送信せず、広告SDKや行動分析SDKも使っていません。自動入力用に任意で保存したパスワードはお使いの端末のiOS Keychain（ロック解除時のみ参照・他端末へ同期なし）にのみ保管され、ポップアップからいつでも削除できます。詳しくはプライバシーポリシーをご覧ください。

開発者の応援について

すべての機能は無料のまま利用できます。アプリ本体から任意の応援チップで開発を支援いただけます。

ご注意

利用には早稲田大学から発行された有効なアカウントが必要です。WasePlusは早稲田大学、Moodle Pty Ltd、Microsoftの公式アプリではなく、これらの組織による承認・後援を示すものではありません。

## Keywords

SSO,Safari,機能拡張,ログイン,大学,学生,時間割,シラバス,学習支援,ワセプラス,iPad,Microsoft

## What's New 2.3.0

- アプリ内の広告をすべて撤廃しました。すべての機能を広告なし・無料で利用でき、データ収集もありません。
- ログイン情報の保存を任意（オプトイン）に変更しました。未登録でもログイン画面スキップ・アカウント選択・サインイン維持・時間割が動作し、任意でKeychainに保存するとパスワード入力まで自動化できます。
- 開発者を任意で応援できるチップ機能を追加しました。

## Review Notes

WasePlus is an unofficial Safari Web Extension that assists sign-in to Waseda Moodle and displays a course timetable on the Moodle dashboard.

Important privacy and security details:
- The extension requests access to `wsdmoodle.waseda.jp`, `login.microsoftonline.com`, and `www.wsl.waseda.jp/syllabus/*`.
- The syllabus host is used to look up course codes and titles and retrieve timetable details after sign-in.
- Saving an email address and password is completely optional (opt-in). Without saving credentials, the extension still skips the Moodle login page, selects a single `@waseda.jp` / `@*.waseda.jp` account on the Microsoft picker, clicks "Yes" on "Stay signed in?", and displays the timetable.
- If a user optionally chooses to save their credentials in the extension popup for autofill, the password is stored exclusively in the device-only iOS Keychain (`kSecAttrAccessibleWhenUnlockedThisDeviceOnly`), is never stored in extension storage or sent to any developer server, is only released to `https://login.microsoftonline.com` during an active user-initiated login flow, and can be deleted at any time from the popup. Error screens and MFA screens halt automation.
- All advertising SDKs (Google Mobile Ads / UMP) have been completely removed. No third-party analytics, tracking, or advertising SDKs are included, and no user data is collected.
- The containing app offers optional consumable tip jar in-app purchases ("Support the Developer": `jp.yuto.campusssohelper.tip.small`, `jp.yuto.campusssohelper.tip.medium`, `jp.yuto.campusssohelper.tip.large`) via StoreKit 2. All features of the app remain completely free regardless of whether a tip is purchased. Purchases can be tested in the App Store sandbox.

The live Moodle flow requires an active account issued by Waseda University, which cannot be shared with App Review. The containing app includes step-by-step setup screenshots showing how to enable the Safari extension, along with the optional tip options and privacy documentation. Please contact the developer through App Store Connect if additional review material is required.

This app is not affiliated with or endorsed by Waseda University, Moodle Pty Ltd, or Microsoft.

Changes in version 2.3.0:
- Removed Google AdMob / UMP SDKs and all ads. App privacy is restored to "Data Not Collected".
- Made credential storage opt-in: login screen skipping, single Waseda account selection, KMSI prompt, and timetable now work without storing credentials, while users who want zero-tap sign-in can optionally save their password in the device-only iOS Keychain.
- Replaced the "Remove Ads" purchase with optional 3-tier consumable tip jar in-app purchases via StoreKit 2.

## App Privacy

App Store Connectの「アプリのプライバシー」では，次の内容で回答する。

- データ収集の有無: **いいえ、このAppからはデータを収集しません（Data Not Collected）**
- 広告・トラッキング: なし（広告SDK・分析SDK・トラッキングSDKを一切含まない）
- アプリ内課金: 任意の消耗型応援チップ3段階（`jp.yuto.campusssohelper.tip.small` / `medium` / `large`）。支払い情報はAppleが処理し，開発者は取得しない。

端末上でのみ処理され，開発者が取得しないデータ:

- ログイン補助のオン・オフ設定，任意登録したメールアドレス，iOS Keychainに保存したパスワード
- ログイン処理中であることを示す一時的な時刻情報
- Moodleの利用者IDと科目IDに対応する時間割，メモ，シラバスキー

## Export Compliance

- 独自または非免除の暗号化: なし
- HTTPS/TLSおよびOSが提供する標準暗号化のみ
- `ITSAppUsesNonExemptEncryption = NO`
