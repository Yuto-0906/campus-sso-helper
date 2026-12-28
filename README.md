# WasePlus

Waseda MoodleからMicrosoft SSOへのログインを補助し，Moodleのダッシュボードに時間割を表示するSafari Web Extensionである。早稲田大学およびMicrosoftの公式アプリではない。

## 資格情報の取扱い

- パスワードはiOSのKeychainへ保存し，端末のロック解除中だけ読み出す。メールアドレスと設定はSafari機能拡張のローカルストレージへ保存する。
- 保存した資格情報はMicrosoftのログイン画面への自動入力だけに使用する。
- 保存データを開発者のサーバーへ送信しない。
- 時間割データはSafari機能拡張のローカルストレージに保存する。
- アクセス対象は`wsdmoodle.waseda.jp`，`login.microsoftonline.com`，シラバスを取得する`www.wsl.waseda.jp`である。
- 端末を第三者と共用する場合は使用せず，利用後に設定画面の「資格情報を削除」を実行する。

## 広告とアプリ内課金

- 広告は包含アプリの設定ガイド画面にだけ表示し，Safari機能拡張のページ内には表示しない。
- 画面下部のバナー広告は320×50ptの固定サイズとする。
- 全画面広告は，起動3回目以降かつ前回の表示から48時間以上経過し，同じ起動でまだ表示していない場合に限り，ページ遷移の完了時に表示する。
- 買い切りの非消耗型アプリ内課金（プロダクトID：`jp.yuto.campusssohelper.removeads`）を購入すると，バナー広告と全画面広告を表示しない。購入の復元にも対応する。
- 広告配信にはGoogle AdMob，同意管理にはGoogle User Messaging Platform（UMP）を使用する。AdMobのアプリIDと広告ユニットIDが未設定の間は広告SDKを初期化しない。
- 設定とリリースの手順は[広告とアプリ内課金の設定](guides/ADMOB_AND_PURCHASE_SETUP.md)を参照する。

## 動作

1. Waseda Moodleのログイン画面からMicrosoft SSOへ移動する。
2. 保存したメールアドレスに一致するアカウントを選択するか，メールアドレスを入力する。
3. Microsoftのパスワード画面へ保存したパスワードを入力し，サインインする。
4. 多要素認証などが必要な場合は利用者が完了する。
5. ログイン後にSafariでMoodleのダッシュボードを開くと，履修科目とシラバスを取得して時間割を表示する。

## 時間割

- Moodleの履修科目APIから科目を取得し，早稲田大学のWebシラバスから年度，学期，曜日，時限，教室を補完する。取得できなかった科目は手動で配置できる。
- 前回取得した科目一覧を先に表示し，Moodleへの最新情報の確認を裏で進める。更新に失敗した場合も保存済みの一覧を表示する。
- 学期切替，科目からMoodle・シラバスへの移動，科目メモ，色，予定メモ，非表示に対応する。
- 最後に選択した学期を端末に保存し，次にダッシュボードを開いたときに復元する。
- 時間割はiPhone・iPadのSafari内に表示される。Chrome拡張機能に保存された時間割設定はSafariへ自動転送されない。
- 時間割機能は，mkihr-ojisan氏の[Better Waseda Moodle](https://github.com/mkihr-ojisan/better-waseda-moodle)の仕様と公開実装（v0.9.5，MIT License）を参考に，iOS向けに実装した。作者名とMITライセンス全文はアプリ内と[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)に掲載している。

## 構成

- `extension/`：Safari Web Extensionの元ソース。
- `Waseda Moodle Auto Login/`：iOS・iPadOS用の包含アプリとXcodeプロジェクト。
- [DESIGN.md](DESIGN.md)：画面のデザイン仕様。値の原本は`design/tokens.json`，描画して確認する画面の一覧は`design/screens.json`に置く。
- `scripts/`：ビルド，署名，リソース同期，ストア素材の作成・登録に使うスクリプト。
- `tests/`：JavaScriptとネイティブ側のテスト。
- `guides/`：開発・導入・リリースの手順書。
  - [MacからiPadへの導入手順](guides/Waseda-Moodle-Safari-Mac導入手順.md)
  - [App Storeリリース手順](guides/APP_STORE_RELEASE手順.md)
  - [広告とアプリ内課金の設定](guides/ADMOB_AND_PURCHASE_SETUP.md)
- [AppStoreAssets/](AppStoreAssets/README.md)：ストア掲載素材，リリース記録，旧素材の保管先。
- `docs/`：GitHub Pagesで公開するサポートサイト。開発用の手順書は`guides/`に置く。
- [PRIVACY.md](PRIVACY.md)：プライバシーポリシー。
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)：第三者実装の帰属表示とライセンス。
- `.github/`：GitHub Actionsのワークフローと実行トリガー。
- `build/`：ローカルのビルド成果物，撮影原本，調査記録。Gitの管理対象外。

開発用コマンドは，特記がなければリポジトリのルートから実行する。`extension/`の変更をアプリへ反映するときは`python scripts/prepare_release_resources.py`を実行し，`node --test`で確認する。

## バージョン

公開準備中のバージョンは`2.2.0`である。公開中の2.1.0に対し，広告と広告非表示の買い切り課金を追加する。
