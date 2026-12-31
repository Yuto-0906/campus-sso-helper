# WasePlus

Waseda Moodleのログイン画面スキップを補助し，Moodleのダッシュボードに時間割を表示するSafari Web Extensionである。メールアドレスやパスワードは保存せず，広告も表示しない。早稲田大学およびMicrosoftの公式アプリではない。

## プライバシーとセキュリティ設計

- **メールアドレス・パスワードは一切保存しない**。認証入力はApple純正のパスワード自動入力（Face ID・Touch ID・iCloudキーチェーン）または手動操作に委ねる。
- 旧バージョン（2.3.0未満）で端末内のローカルストレージやiOS Keychainに保存されていた資格情報は，起動時に自動で削除する（ネイティブ側は読み出し・保存APIを廃止し，削除専用）。
- 端末内のデータを開発者のサーバーへ送信しない。広告SDKや行動分析SDKも組み込んでいない。
- 端末内に保存するのは，ログイン補助のオン・オフ設定，フロー判定用の一時時刻，時間割データ，および旧データ削除完了フラグのみである。
- アクセス対象は`wsdmoodle.waseda.jp`，`login.microsoftonline.com`，シラバスを取得する`www.wsl.waseda.jp`の3サイトである。

## 開発者応援チップ（アプリ内課金）

- 広告は表示せず，すべての機能を無料で提供する。
- 本体アプリ（`Waseda Moodle Auto Login`）に，StoreKit 2の消耗型アプリ内課金による任意の応援チップを3段階用意している。
  - `jp.yuto.campusssohelper.tip.small`（¥160相当）
  - `jp.yuto.campusssohelper.tip.medium`（¥300相当）
  - `jp.yuto.campusssohelper.tip.large`（¥500相当）
- 設定とリリースの手順は[アプリ内課金（応援チップ）の設定](guides/ADMOB_AND_PURCHASE_SETUP.md)を参照する。

## 動作

1. Waseda Moodleのログイン画面（`/login/index.php`）からMicrosoft SSOへ自動で移動する。
2. Microsoftのアカウント選択画面に`@waseda.jp`または`@*.waseda.jp`のアカウントが1件だけ表示されている場合，そのアカウントを自動で選択する。
3. メールアドレスやパスワード入力，多要素認証の画面では介入せず，利用者のFace ID／Touch IDまたは手動入力に委ねる。
4. 「サインインの状態を維持しますか？」画面では「はい」を自動で選択する。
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
  - [アプリ内課金（応援チップ）の設定](guides/ADMOB_AND_PURCHASE_SETUP.md)
- [AppStoreAssets/](AppStoreAssets/README.md)：ストア掲載素材，リリース記録，旧素材の保管先。
- `docs/`：GitHub Pagesで公開するサポートサイト。開発用の手順書は`guides/`に置く。
- [PRIVACY.md](PRIVACY.md)：プライバシーポリシー。
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)：第三者実装の帰属表示とライセンス。
- `.github/`：GitHub Actionsのワークフローと実行トリガー。
- `build/`：ローカルのビルド成果物，撮影原本，調査記録。Gitの管理対象外。

開発用コマンドは，特記がなければリポジトリのルートから実行する。`extension/`の変更をアプリへ反映するときは`python scripts/prepare_release_resources.py`を実行し，`node --test`で確認する。

## バージョン

現在の開発中バージョンは`2.3.0`である。メールアドレス・パスワードの保存を完全に廃止し，Google AdMob広告を撤廃して「データ未収集・広告なし」の構成へ刷新し，任意の応援チップを追加する。
