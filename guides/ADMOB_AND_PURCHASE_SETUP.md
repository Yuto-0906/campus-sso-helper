# 広告とアプリ内課金の設定

この手順書は，WasePlusの本体アプリに表示する広告と，広告を非表示にする買い切りのアプリ内課金を有効にするための作業をまとめる。コマンドとパスは，特記がなければリポジトリのルートを基準とする。

審査への提出と公開の一般的な手順は[App Storeリリース手順](APP_STORE_RELEASE手順.md)を参照する。

## 1. 実装の概要

| 項目 | 内容 |
| --- | --- |
| 広告を表示する場所 | 包含アプリ（`Waseda Moodle Auto Login`）の設定ガイド画面のみ。Safari機能拡張のページ内には表示しない。 |
| バナー | 画面下部に320×50ptの固定サイズで中央配置する。アンカー付きアダプティブバナーや大型バナーは使わない。 |
| 全画面広告 | 起動3回目以降，前回の表示から48時間以上経過し，同じ起動でまだ表示していない場合に限り，ページ遷移の完了時に表示する。 |
| 広告を非表示にする課金 | 非消耗型のアプリ内課金。プロダクトIDは`jp.yuto.campusssohelper.removeads`。購入するとバナーと全画面広告を表示しない。 |
| 使用SDK | Google Mobile Ads SDK 13.13.0（`GoogleMobileAds`）とGoogle User Messaging Platform 3.1.0（`GoogleUserMessagingPlatform`）。Swift Package Managerで追加済み。 |
| 広告を出す条件 | `Info.plist`の`GADApplicationIdentifier`と，本番の広告ユニットIDが有効な形式になるまで，広告SDKを初期化しない。 |

実装上のファイルは次のとおりである。

- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/AdConfiguration.swift`：AdMobのIDと有効性の判定。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/InterstitialPolicy.swift`：全画面広告の頻度制御と端末内の記録。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/PurchaseManager.swift`：StoreKit 2による購入・復元・権利確認。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/AdManager.swift`：同意取得，バナー，全画面広告の読み込みと表示。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/ViewController.swift`：バナー領域のレイアウトと購入画面の操作。
- `Waseda Moodle Auto Login/Waseda Moodle Auto Login/Resources/Base.lproj/Main.html`：購入ボタンと広告の説明。

## 2. 設定が必要な値

提出前に，次の4つを設定する。

| 設定する場所 | 値 |
| --- | --- |
| `Waseda Moodle Auto Login/Waseda Moodle Auto Login/Info.plist`の`GADApplicationIdentifier` | AdMobで作成したiOSアプリのアプリID（`ca-app-pub-...~...`） |
| `AdConfiguration.productionBannerUnitID` | 320×50のバナー広告ユニットID |
| `AdConfiguration.productionInterstitialUnitID` | インタースティシャル広告ユニットID |
| App Store Connectのアプリ内課金 | プロダクトID`jp.yuto.campusssohelper.removeads` |

## 3. AdMobの設定

### 3.1 アプリを登録する

1. [AdMob](https://apps.admob.com/)にサインインする。
2. 「アプリ」→「アプリを追加」を選ぶ。
3. プラットフォームでiOSを選び，App Storeに公開中の場合は「Google Play/App Storeにアプリを登録済み」を選んで`WasePlus`を選択する。まだストアに公開されていない場合は「未公開」を選び，表示名に`WasePlus`，Bundle IDに`jp.yuto.campusssohelper`を入力する。
4. 作成後に表示されるアプリIDを控える。

### 3.2 アプリIDをInfo.plistに設定する

`Waseda Moodle Auto Login/Waseda Moodle Auto Login/Info.plist`の`GADApplicationIdentifier`を，控えたアプリIDに置き換える。

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-0000000000000000~0000000000</string>
```

`SKAdNetworkItems`はGoogleが推奨する識別子を設定済みである。SDKの更新で変更された場合は，[Google Mobile Ads SDKの設定手順](https://developers.google.com/admob/ios/quick-start)に掲載された最新のリストに合わせる。

### 3.3 広告ユニットを作成する

1. AdMobの「広告ユニット」からバナー広告ユニットを作成する。名前の例は`WasePlus Banner`，広告の種類は「バナー」，サイズは固定の320×50を選ぶ。
2. 作成したバナー広告ユニットIDを`AdConfiguration.productionBannerUnitID`に設定する。
3. インタースティシャル広告ユニットを作成する。名前の例は`WasePlus Interstitial`。
4. 作成したインタースティシャル広告ユニットIDを`AdConfiguration.productionInterstitialUnitID`に設定する。

`AdConfiguration.swift`の該当箇所は次のとおりである。

```swift
static let productionBannerUnitID = "ca-app-pub-0000000000000000/0000000000"
static let productionInterstitialUnitID = "ca-app-pub-0000000000000000/0000000000"
```

広告の自動更新はAdMob側の設定に従う。全画面広告の頻度制御はアプリ側で行うため，AdMob側で追加の頻度制限は不要である。

### 3.4 テスト広告で確認する

開発中は，`Info.plist`の`GADApplicationIdentifier`をGoogleのテスト用アプリIDに置き換える。

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-3940256099942544~1458002511</string>
```

この値が設定されている間，`AdConfiguration`はGoogleのテスト用広告ユニットID（バナーは`ca-app-pub-3940256099942544/2934735716`，インタースティシャルは`ca-app-pub-3940256099942544/4411468910`）を自動的に使う。本番用の広告ユニットIDを設定する前でも，テスト広告で表示と購入の動作を確認できる。

本番のアプリIDに戻すと，コードに設定した本番の広告ユニットIDが使われる。テスト用アプリIDのままApp Storeへ提出しないこと。実機をAdMobのテストデバイスとして登録する方法は，[Googleのテスト広告の手順](https://developers.google.com/admob/ios/test-ads)を参照する。

### 3.5 同意管理（UMP）とATT

- Google AdMobの「プライバシーとメッセージング」で，必要な地域（EEA・英国・スイスなど）向けの同意メッセージを作成して公開する。アプリは起動時にUMPの同意情報を更新し，必要な場合だけ同意フォームを表示する。
- 同意の変更が必要な場合，アプリ内に「広告のプライバシー設定」ボタンが表示される。このボタンはUMPが変更導線を必要と判定した場合だけ表示される。
- 本アプリはATT（App Tracking Transparency）を実装しておらず，`NSUserTrackingUsageDescription`も設定していない。AdMobの「プライバシーとメッセージング」でATTメッセージは作成しないこと。ATTを導入する場合は，`Info.plist`への説明文の追加，`ATTrackingManager`の呼び出し，App Store Connectのトラッキング申告の見直しが必要になる。

## 4. App Store Connectのアプリ内課金

### 4.1 プロダクトを作成する

1. App Store Connectで対象のアプリを開き，「収益化」→「App 内課金」→「作成」を選ぶ。
2. 種類は「非消耗型」を選ぶ。
3. 参照名に`広告を非表示`，プロダクトIDに`jp.yuto.campusssohelper.removeads`を入力する。プロダクトIDはコードの`PurchaseManager.adFreeProductID`と一致させる。作成後は変更できない。
4. 価格を日本で¥300に設定する。ほかの地域の価格はApp Store Connectの自動換算に従う。アプリ内のボタンにはStoreKitが返す`displayPrice`を表示するため，コードに金額を書く必要はない。
5. ローカライズ（日本語）の表示名を`広告を非表示`，説明を`アプリの設定ガイドに表示される広告を非表示にします。`とする。
6. 審査用のスクリーンショットを登録する。アプリ内の購入セクションを撮影したものを使用する。
7. 保存後，「App Store用に提出」から最初のアプリ内課金として審査へ提出できる状態にする。

プロダクトが「利用可能」になる前に購入ボタンを押すと，アプリは「現在この購入を利用できません」と表示する。

### 4.2 審査用に提出する

- アプリの新しいバージョンを審査へ提出するとき，App 内課金の項目から作成したプロダクトを一緒に選択する。
- 審査メモには，買い切りの非消耗型課金であること，購入後に広告が非表示になること，購入の復元ボタンがあることを記載する。文案は`AppStoreAssets/metadata-ja.md`のReview Notesを参照する。

### 4.3 ローカルでテストする

1. Xcodeでプロジェクトを開き，`File`→`New`→`File...`からStoreKit Configuration Fileを作成する。
2. プロダクトID`jp.yuto.campusssohelper.removeads`を非消耗型として追加し，価格を¥300に設定する。
3. スキームの`Run`→`Options`→`StoreKit Configuration`で作成したファイルを選択する。
4. 次の項目を確認する。
   - 購入画面が開き，商品名と価格が表示される。
   - 購入を完了するとバナーと全画面広告が消える。
   - キャンセルすると何も変わらない。
   - アプリを再起動しても広告が表示されない。
   - 「購入を復元」で購入状態が復元される。
5. TestFlightでもサンドボックス環境で購入と復元を確認する。

## 5. App Store Connectのプライバシーとメタデータ

### 5.1 アプリのプライバシー

AdMobを導入すると，従来の「データを収集していない」という回答は使えなくなる。App Store Connectの「アプリのプライバシー」で，Google Mobile Ads SDKのデータ収集を含めて回答し直す。

- Googleの[App Storeのデータ開示要件](https://developers.google.com/admob/ios/privacy/data-disclosure)を確認する。このページには，SDKが収集する可能性のあるデータ（端末ID，広告データ，クラッシュログ，パフォーマンスデータ，粗い位置情報，操作情報など）と，SDKがプライバシーマニフェストを含むことが示されている。
- 「サードパーティ広告」を目的とするデータ収集を，実際のAdMobの設定と配信地域に合わせて申告する。
- 本アプリはATTを実装しておらず，IDFAによるトラッキングを行わない。「トラッキング」の回答は，Googleの開示ガイドとAdMobの設定を確認して判断する。
- アプリのプライバシーポリシーURLは`https://yuto-0906.github.io/campus-sso-helper/privacy.html`のままである。`docs/privacy.html`を更新済みなので，Pagesの公開後に内容を確認する。

`AppStoreAssets/metadata-ja.md`のApp PrivacyとReview Notesも更新済みである。実際のAdMobの設定に合わせて見直す。

### 5.2 説明文と審査メモ

`AppStoreAssets/metadata-ja.md`を更新済みである。

- 説明文のプライバシーの節に，本体アプリの広告，広告を非表示にする買い切り課金，ATTを使わないことを記載した。
- 審査メモに，広告を表示する範囲，バナーの固定サイズ，全画面広告の頻度制限，課金のプロダクトIDと復元ボタン，ATTを使わないことを記載した。
- What's Newに広告と課金の項目を追加した。この変更を新しいMarketing Version（例：2.2.0）として出す場合は，見出しとリリース記録を分ける。

### 5.3 プライバシーポリシーの同梱

プライバシーポリシーの更新をアプリ内の法的表示へ反映するため，リソースを同期する。

```bash
python scripts/prepare_release_resources.py
```

このコマンドは`docs/privacy.html`をアプリ内の`Resources/legal/privacy.html`へコピーする。実行後，`git status`で意図しない差分が出ていないことを確認する。

## 6. テストとビルド

### 6.1 リソース同期とJavaScriptテスト

```bash
python scripts/prepare_release_resources.py
node --test
```

### 6.2 ネイティブテスト

全画面広告の頻度制御とAdMob IDの検証は，macOSの`swiftc`で単体テストできる。

```bash
swiftc \
  "Waseda Moodle Auto Login/Waseda Moodle Auto Login/AdConfiguration.swift" \
  "Waseda Moodle Auto Login/Waseda Moodle Auto Login/InterstitialPolicy.swift" \
  tests/native/InterstitialPolicyTests.swift \
  -o /private/tmp/interstitial-policy-tests
/private/tmp/interstitial-policy-tests
```

`PASS: interstitial frequency policy, frequency store and AdMob configuration validation`と表示されれば成功である。

### 6.3 Xcodeでパッケージを解決する

初回のビルドでは，Swift Package Managerが次の2つのパッケージを取得する。ネットワークに接続した状態でXcodeの`File`→`Packages`→`Resolve Package Versions`を実行するか，通常どおりビルドする。

- `https://github.com/googleads/swift-package-manager-google-mobile-ads.git`（13.13.0以上，14.0.0未満）
- `https://github.com/googleads/swift-package-manager-google-user-messaging-platform.git`（3.1.0以上，4.0.0未満）

パッケージ解決に失敗する場合は，`File`→`Packages`→`Reset Package Caches`を実行してから再度解決する。生成された`Package.resolved`は，再現性のためコミットしておく。

### 6.4 ビルド番号とバージョン

App Store Connectへアップロード済みのビルド12があるため，今回の変更はBuild Numberを13以上にする。次の4箇所（本体と拡張のDebug・Release）の`CURRENT_PROJECT_VERSION`を更新する。

- `Waseda Moodle Auto Login/Waseda Moodle Auto Login.xcodeproj/project.pbxproj`

公開準備中の2.1.0をすでに審査へ提出している場合は，Marketing Versionを2.2.0へ上げて新しいバージョンを作成する。まだ提出していない場合は，2.1.0のままBuild Numberだけを上げる。

## 7. リリース前の動作確認

- [ ] `Info.plist`の`GADApplicationIdentifier`が本番のアプリIDになっている。
- [ ] `productionBannerUnitID`と`productionInterstitialUnitID`が本番の広告ユニットIDになっている。
- [ ] 初回起動と2回目の起動では全画面広告が表示されない。
- [ ] 3回目以降の起動でも，ページ遷移がなければ全画面広告が表示されない。
- [ ] ページ遷移時に全画面広告が表示されるのは，前回の表示から48時間以上経過した場合だけである。
- [ ] 同じ起動中に全画面広告が2回以上表示されない。
- [ ] バナー広告が画面下部に320×50ptで表示され，それより大きくならない。
- [ ] Safari機能拡張のページ内には広告が表示されない。
- [ ] 購入ボタンにApp Storeの価格が表示される。
- [ ] 購入後はバナーと全画面広告が表示されず，アプリを再起動しても表示されない。
- [ ] 「購入を復元」で購入状態が復元される。
- [ ] 返金や取り消しにより権利がなくなった場合，広告が再び表示される。
- [ ] EEAなどでUMPの同意フォームが表示され，必要に応じて「広告のプライバシー設定」が表示される。
- [ ] App Store Connectの「アプリのプライバシー」を更新し，「広告を含む」に回答している。
- [ ] プライバシーポリシーを同期し，GitHub Pagesへ公開している。
- [ ] App Store Connectでアプリ内課金を作成し，審査用に提出している。

## 8. 注意事項

- テスト用アプリIDのまま提出すると，本番ではテスト広告が表示される。必ず本番のアプリIDへ戻す。
- 本番のアプリIDと広告ユニットIDが未設定または形式不正の場合，アプリはクラッシュせず，広告を表示せずに動作する。
- 広告を表示するのは本体アプリの設定ガイド画面だけである。Safari機能拡張のページ内へ広告を追加する場合は，別の広告実装と，審査・ポリシー上の確認が必要になる。
- AdMobのポリシー上，アプリ起動直後の全画面広告や，短時間に繰り返す全画面広告は避ける。現在の実装は起動回数・経過時間・ページ遷移・1起動1回の4条件で制限している。この条件を緩める場合は，ユーザー体験とAdMobのポリシーを確認する。
- 購入状態はStoreKit 2の`Transaction.currentEntitlements`で確認する。購入状態をUserDefaultsへ独自に保存しない。
- プライバシーポリシーやApp Storeのプライバシー申告は，AdMobの設定やSDKの更新で変わり得る。リリースのたびにGoogleの最新の開示ガイドを確認する。
