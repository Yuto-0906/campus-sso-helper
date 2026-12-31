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

SafariのWaseda Moodleでログイン画面をスキップし、時間割をそのまま表示できる拡張機能です。パスワード非保存・広告なしで安心。

## Description

いつものWaseda Moodleを、もう少し使いやすく。WasePlus（ワセプラス）は、ログイン時の面倒な画面遷移を減らし、履修科目の時間割をMoodle上に表示するiPhone・iPad向けの非公式Safari機能拡張です。

メールアドレスやパスワードの登録は一切不要。広告もなく、すべての機能を無料で使えます。

主な機能

・Waseda Moodleのログイン画面からMicrosoftサインインへ自動で移動
・アカウント選択画面で早稲田アカウントを自動選択
・「サインインの状態を維持しますか？」を自動でスキップ
・パスワード入力や多要素認証はiPhone・iPad標準のFace ID・Touch IDにお任せ
・履修科目とシラバスを読み込み、曜日・時限・教室入りの時間割を表示
・学期の切り替え、曜日・時限の手動修正、科目ごとのメモ・色分け、予定の追加

アプリを開き直しても前回の学期と時間割がそのまま残るため、授業前でもすぐ教室を確認できます。シラバスから取れなかった科目も手動で配置できます。

Better Waseda Moodleについて

時間割の科目取得やシラバス検索の仕組みは、mkihr-ojisan氏のBetter Waseda Moodle（MIT License）を参考にiOS向けに実装しています。アプリ内の「オープンソースライセンス」に作者名、参照先、ライセンス全文を掲載しています。
参照先：https://github.com/mkihr-ojisan/better-waseda-moodle

プライバシーと安全性

WasePlusはメールアドレスもパスワードも一切保存しません。認証情報はApple純正の「パスワード」（Face ID・Touch ID・iCloudキーチェーン）に委ね、WasePlusが読み取ることはありません。時間割データは端末内のSafari拡張領域だけに保存し、開発者のサーバーへは送信しません。広告SDKや行動分析SDKも使っていません。詳しくはプライバシーポリシーをご覧ください。

開発者の応援について

すべての機能は無料のまま利用できます。アプリ本体から任意の応援チップで開発を支援いただけます。

ご注意

利用には早稲田大学から発行された有効なアカウントが必要です。WasePlusは早稲田大学、Moodle Pty Ltd、Microsoftの公式アプリではなく、これらの組織による承認・後援を示すものではありません。

## Keywords

SSO,Safari,機能拡張,ログイン,大学,学生,時間割,シラバス,学習支援,ワセプラス,iPad,Microsoft

## What's New 2.3.0

- パスワード・メールアドレスの保存機能を廃止し、初期設定なし・完全非保存の設計に刷新しました。パスワード入力はiPhone・iPad標準のFace ID・Touch IDに任せ、ログイン画面のスキップ・アカウント選択・サインイン維持のみを補助します。
- 以前のバージョンで保存されていたメールアドレスやキーチェーン内のパスワードは、起動時に自動で削除します。
- アプリ内の広告をすべて撤廃しました。すべての機能を広告なし・無料で利用できます。
- 開発者を任意で応援できるチップ機能を追加しました。

## Review Notes

WasePlus is an unofficial Safari Web Extension that assists navigation during sign-in to Waseda Moodle and displays a course timetable on the Moodle dashboard.

Important privacy and security details:
- The extension requests access to `wsdmoodle.waseda.jp`, `login.microsoftonline.com`, and `www.wsl.waseda.jp/syllabus/*`.
- The syllabus host is used to look up course codes and titles and retrieve timetable details after sign-in.
- WasePlus does NOT collect, store, read, or autofill email addresses or passwords. Users authenticate using iOS/iPadOS native Password AutoFill (Face ID / Touch ID / iCloud Keychain) or manual entry.
- The extension only redirects from the Moodle login page to the Microsoft SSO endpoint, selects a single `@waseda.jp` / `@*.waseda.jp` tile on the Microsoft account picker when uniquely present, and clicks "Yes" on the "Stay signed in?" prompt. Email/password fields, MFA, consent, and password-change screens are never touched or bypassed.
- For users updating from earlier versions (< 2.3.0), any legacy credentials stored in extension local storage or iOS Keychain are automatically purged on launch. Keychain read and write APIs have been completely removed.
- All advertising SDKs (Google Mobile Ads / UMP) have been completely removed. No third-party analytics, tracking, or advertising SDKs are included, and no user data is collected.
- The containing app offers optional consumable tip jar in-app purchases ("Support the Developer": `jp.yuto.campusssohelper.tip.small`, `jp.yuto.campusssohelper.tip.medium`, `jp.yuto.campusssohelper.tip.large`) via StoreKit 2. All features of the app remain completely free regardless of whether a tip is purchased. Purchases can be tested in the App Store sandbox.

The live Moodle flow requires an active account issued by Waseda University, which cannot be shared with App Review. The containing app includes step-by-step setup screenshots showing how to enable the Safari extension, along with the optional tip options and privacy documentation. Please contact the developer through App Store Connect if additional review material is required.

This app is not affiliated with or endorsed by Waseda University, Moodle Pty Ltd, or Microsoft.

Changes in version 2.3.0:
- Removed all email and password storage/autofill. Authentication is now fully delegated to Apple native AutoFill / Face ID; the extension only assists login screen skipping, single Waseda account selection, and the KMSI prompt.
- Added automatic cleanup of legacy credentials stored by previous versions.
- Removed Google AdMob / UMP SDKs and all ads. App privacy is restored to "Data Not Collected".
- Replaced the "Remove Ads" purchase with optional 3-tier consumable tip jar in-app purchases via StoreKit 2.

## App Privacy

App Store Connectの「アプリのプライバシー」では，次の内容で回答する。

- データ収集の有無: **いいえ、このAppからはデータを収集しません（Data Not Collected）**
- 広告・トラッキング: なし（広告SDK・分析SDK・トラッキングSDKを一切含まない）
- アプリ内課金: 任意の消耗型応援チップ3段階（`jp.yuto.campusssohelper.tip.small` / `medium` / `large`）。支払い情報はAppleが処理し，開発者は取得しない。

端末上でのみ処理され，開発者が取得しないデータ:

- ログイン補助のオン・オフ設定
- ログイン処理中であることを示す一時的な時刻情報
- Moodleの利用者IDと科目IDに対応する時間割，メモ，シラバスキー
- 旧バージョン資格情報の削除完了フラグ

## Export Compliance

- 独自または非免除の暗号化: なし
- HTTPS/TLSおよびOSが提供する標準暗号化のみ
- `ITSAppUsesNonExemptEncryption = NO`
