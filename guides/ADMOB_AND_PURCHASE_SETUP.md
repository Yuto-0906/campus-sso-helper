# アプリ内課金（応援チップ）の設定

この手順書は，WasePlusの本体アプリに配置する任意の応援チップ（消耗型のアプリ内課金）をApp Store Connectで設定し，動作確認するための作業をまとめる。バージョン2.3.0でGoogle AdMobおよび広告非表示課金はすべて撤廃した。コマンドとパスは，特記がなければリポジトリのルートを基準とする。

審査への提出と公開の一般的な手順は[App Storeリリース手順](APP_STORE_RELEASE手順.md)を参照する。

## 1. 実装の概要

| 項目 | 内容 |
| --- | --- |
| 広告 | なし（Google AdMob／UMP等の広告・トラッキングSDKは組み込んでいない）。 |
| 応援チップの種類 | 消耗型（Consumable）のアプリ内課金・3段階。すべての機能は無料のまま利用でき，購入による機能制限の解除は行わない。 |
| プロダクトID（小） | `jp.yuto.campusssohelper.tip.small`（¥160相当：コーヒー1杯で応援） |
| プロダクトID（中） | `jp.yuto.campusssohelper.tip.medium`（¥300相当：カフェラテで応援） |
| プロダクトID（大） | `jp.yuto.campusssohelper.tip.large`（¥500相当：ランチで応援） |
| 課金基盤 | StoreKit 2（`PurchaseManager.swift`）。価格はStoreKitの`displayPrice`を動的に表示する。 |

実装上のファイルは次のとおりである。

- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/PurchaseManager.swift`：StoreKit 2による3段階チップの商品取得・購入・トランザクション検証と`finish()`処理。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/ViewController.swift`：`campus-sso-helper://tip-{small,medium,large}`の受け取りと，`window.wasePlusSetTipState`による画面状態更新。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/Resources/Base.lproj/Main.html`：「開発者を応援する」セクションのUI。

## 2. App Store Connectでプロダクトを作成する

App Store Connectで対象のアプリ（`WasePlus｜Safari拡張`）を開き，「収益化」→「App 内課金」→「作成」から次の3件をすべて**消耗型**として作成する。

| 参照名 | プロダクトID | 日本での価格 | ローカライズ表示名（日本語） | ローカライズ説明（日本語） |
| --- | --- | --- | --- | --- |
| 応援チップ（小） | `jp.yuto.campusssohelper.tip.small` | ¥160 | コーヒー1杯で応援 | WasePlusの開発を応援する任意のチップです。すべての機能は無料のまま利用できます。 |
| 応援チップ（中） | `jp.yuto.campusssohelper.tip.medium` | ¥300 | カフェラテで応援 | WasePlusの開発を応援する任意のチップです。すべての機能は無料のまま利用できます。 |
| 応援チップ（大） | `jp.yuto.campusssohelper.tip.large` | ¥500 | ランチで応援 | WasePlusの開発を応援する任意のチップです。すべての機能は無料のまま利用できます。 |

各プロダクトで次を設定する。

1. 審査用のスクリーンショットとして，本体アプリの「開発者を応援する」セクションを撮影した画像を登録する。
2. App Reviewの審査対策として，画面や説明文に「寄付（Donation）」という語を使わず「応援チップ（Tip）」として案内する。
3. 3件とも保存後，バージョン2.3.0の提出時にApp内課金として紐付けて一緒に審査へ提出する。
4. 旧バージョンの非消耗型課金（`jp.yuto.campusssohelper.removeads`）が下書き等で残っている場合は，今回提出しない。

プロダクトがまだ「利用可能」になる前に購入ボタンを押した場合，アプリは「現在この応援チップを利用できません」と案内し，クラッシュしない。

## 3. ローカルおよびSandboxでテストする

1. Xcodeでプロジェクトを開き，`File`→`New`→`File...`からStoreKit Configuration Fileを作成する（コミット不要）。
2. 上記3つのプロダクトIDをすべて**消耗型（Consumable）**として追加し，価格を¥160／¥300／¥500に設定する。
3. スキームの`Run`→`Options`→`StoreKit Configuration`で作成したファイルを選択する。
4. 次の項目を確認する。
   - 3つの行すべてにStoreKitの`displayPrice`が表示される。
   - いずれかを購入すると処理中表示が出て，完了後にお礼メッセージが表示される。
   - 消耗型のため，同じ金額を繰り返し購入できる。
   - キャンセルしてもエラーにならず通常の表示に戻る。
5. TestFlightまたはSandboxアカウントでも実機で同様の確認を行う。

## 4. App Store Connectのプライバシー設定

バージョン2.3.0ではGoogle AdMobを完全に撤廃し，メールアドレス・パスワードの保存も廃止したため，App Store Connectの「アプリのプライバシー」を**「いいえ、このAppからはデータを収集しません（Data Not Collected）」**へ戻して公開する。

## 5. リリース前のテストとリソース同期

```bash
python scripts/prepare_release_resources.py
node --test
```

ネイティブ側の旧データ削除ロジックは，macOS環境で次の単体テストを実行して確認する。

```bash
swiftc \
  "Waseda Moodle Auto Login/Waseda Moodle Auto Login Extension/CredentialStore.swift" \
  tests/native/CredentialStoreTests.swift \
  -o /private/tmp/credential-store-tests
/private/tmp/credential-store-tests
```

## 6. 提出前のチェックリスト

- [ ] App Store Connectに3つの消耗型プロダクト（`tip.small` / `tip.medium` / `tip.large`）を作成し，審査用スクリーンショットを登録した。
- [ ] 本体アプリで3つのチップの価格表示と購入完了・キャンセルを確認した。
- [ ] App Store Connectの「アプリのプライバシー」を「データを収集していない」に更新・公開した。
- [ ] プライバシーポリシー（`docs/privacy.html`）とアプリ内同梱版（`Resources/legal/privacy.html`）を同期し，GitHub Pagesへ反映した。
- [ ] `AppStoreAssets/metadata-ja.md`の説明文・What's New・審査メモをApp Store Connectへ反映した。
