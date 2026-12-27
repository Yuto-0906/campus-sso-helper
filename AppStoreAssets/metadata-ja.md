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

Waseda Moodleへのログインを補助し，履修科目の時間割をSafariに表示します。シラバスから曜日・時限・教室も取得します。

## Description

いつものMoodleに，見やすい時間割を。WasePlus（ワセプラス）は，Waseda Moodleの時間割とログインを使いやすくする，iPhone・iPad向けの非公式Safari機能拡張です。

主な機能

・対象のログイン画面からMicrosoft SSOへ自動で移動
・保存した大学メールアドレスに一致するアカウントを選択
・メールアドレスとパスワードを自動入力
・サインイン後は学習支援サイトへ自動で戻る
・多要素認証や追加確認が必要な場合は画面を停止
・ログイン後に履修科目とシラバスを取得し，時間割を表示
・学期の切替，曜日・時限の手動修正，科目メモ，予定メモ

開き直しても，前回の学期と時間割からすぐに確認できます。シラバスから取得できなかった科目は手動で配置でき，教室やメモ，色も自分で変更できます。アプリ内では，大学へのログインなしで時間割のサンプルを試せます。

Better Waseda Moodleについて

時間割機能は，mkihr-ojisan氏のBetter Waseda Moodleの仕様と公開実装（MIT License）を参考に，iOS向けに実装しています。アプリ内の「オープンソースライセンス」に作者名，参照先，ライセンス全文を掲載しています。
参照先：https://github.com/mkihr-ojisan/better-waseda-moodle

プライバシー

パスワードはiOSのKeychainに保存し，端末のロック解除中にMicrosoftのログイン画面への入力だけに使用します。メールアドレスと時間割データはSafari機能拡張の端末内領域に保存します。履修科目の検索には早稲田大学のWebシラバスを利用します。開発者のサーバーへは送信しません。アプリ本体の設定ガイド画面にはGoogle AdMobによる広告が表示され，買い切りのアプリ内課金で広告を非表示にできます。本アプリはApp Tracking Transparencyによる追跡許可を求めておらず，IDFAを用いたトラッキングや行動分析SDKは使用していません。広告と課金の詳細はプライバシーポリシーをご確認ください。

ご注意

本アプリの利用には，対象の教育機関から発行された有効なアカウントが必要です。WasePlusは，対象の教育機関，Moodle Pty LtdおよびMicrosoftの公式アプリではなく，これらの組織による承認・後援を示すものではありません。

## Keywords

SSO,Safari,機能拡張,ログイン,大学,学生,時間割,シラバス,学習支援,自動入力,Microsoft

## What's New 2.2.0

- アプリ本体の設定ガイド画面に広告を追加しました。画面下部のバナー広告と，ごくまれに表示される全画面広告があります。
- 買い切りのアプリ内課金（¥300）で広告を非表示にできるようにしました。「購入を復元」から機種変更後も復元できます。
- プライバシーポリシーを更新し，広告とアプリ内課金についての説明を追加しました。

## Review Notes

WasePlus is an unofficial Safari Web Extension that assists a user-controlled sign-in flow from a specific university learning service to Microsoft SSO.

Important security details:
- The extension requests access to `wsdmoodle.waseda.jp`, `login.microsoftonline.com`, and `www.wsl.waseda.jp/syllabus/*`.
- The syllabus host is used to look up course codes and titles and retrieve timetable details after sign-in.
- Passwords are stored in the iOS Keychain using kSecAttrAccessibleWhenUnlockedThisDeviceOnly. The previous local-storage password is removed only after a successful migration. The email address and timetable preferences remain in local extension storage. Credentials are never sent to the developer.
- The password is inserted only into the Microsoft-hosted password field during a user-initiated login flow.
- MFA, consent, password-change, and other additional-verification screens are never bypassed.
- The containing app displays ads from Google AdMob (banner ads in a fixed 320x50 size at the bottom of the screen, and occasionally an interstitial ad after a page transition). Ads are not shown inside the Safari web extension. The interstitial frequency is limited by launch count, elapsed time, and a per-session cap.
- The containing app offers a one-time, non-consumable in-app purchase ("Remove Ads", product ID: `jp.yuto.campusssohelper.removeads`) that hides all ads. A "Restore Purchases" button is available. The purchase can be tested in the App Store sandbox.
- Google AdMob and the Google User Messaging Platform (UMP) SDK are used for advertising and consent management. The app does not request App Tracking Transparency permission and does not use the advertising identifier (IDFA) for tracking. Purchases are processed by Apple; the developer does not receive payment information.
- The app's privacy policy explains advertising, consent, and the in-app purchase.
- To review the timetable without an institutional account, open the containing app and tap "時間割のサンプルを試す" (Try the timetable sample). This offline page uses fictional courses and the same timetable renderer and editor as the extension. It supports term switching, course edits, colors, hiding, and schedule notes. Closing the sample discards its edits. It does not contact university or sign-in services.

The live flow requires an active account issued by the supported educational institution. Such credentials cannot be shared with App Review. The containing app explains setup and data handling. Please contact the developer through App Store Connect if additional review material is required.

This app is not affiliated with or endorsed by Waseda University, Moodle Pty Ltd, or Microsoft.

Changes from the released version 2.0.0: timetable display, public syllabus lookups, restored term selection, cached timetable display, password storage protection, AdMob advertising in the containing app, and a one-time in-app purchase to remove ads. Timetable data is obtained for the signed-in user on their own device, not through a developer backend. Syllabus requests are sequential, paced, and cached. We do not distribute course materials or bypass access controls. The containing app includes the MIT license and attribution for the Better Waseda Moodle reference implementation.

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
