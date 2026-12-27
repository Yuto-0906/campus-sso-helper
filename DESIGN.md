# WasePlusのデザイン仕様

画面を作る・直す前に必ず読む。値の原本は`design/tokens.json`で，末尾の表とCSSの変数はそこから生成する。

## 製品と利用者

- 製品：Waseda Moodleへのログインを補助し，時間割を表示するiPhone・iPad向けの非公式Safari機能拡張と，その設定ガイドを載せた包含アプリ。
- 利用者：早稲田大学の学生。授業の前や移動中に，主にiPhoneで，短時間だけ使う。設定ガイドは導入時に1回読む。
- 技術：HTML，CSS，JavaScript（`WKWebView`とSafari拡張のポップアップ）。サポートサイトは静的HTML（GitHub Pages）。
- 印象：iPhoneの設定アプリの続きに見えること。製品らしさは，主ボタンの茶色と言葉だけで出す。早稲田大学の公式アプリと誤認される表現を避ける。

## 土台とする体系

**Apple Human Interface Guidelinesを土台とする。** iPhone・iPad専用で，設定アプリやSafariの画面と行き来しながら使うためである。数値だけでなく，画面の構成と装飾の少なさも従う。

| HIGの考え方 | この製品での形 |
|---|---|
| ブランドの色は主操作に絞る（Branding） | 茶色は主ボタンと押せる文字だけ。背景，見出し，番号には使わない |
| 装飾より内容を優先し，ロゴを繰り返さない（Branding） | 画面にアイコンや見出し帯を置かない |
| まとまりはグループ化したリストで示す（Lists and tables） | 設定ガイドとポップアップは，見出し，リスト，脚注の3つだけで組む |
| システムの使い方を教え込まない（Onboarding） | 手順は3行にとどめ，画面の模型を置かない |

| 借りるもの | 体系 | 使う場所と理由 |
|---|---|---|
| 600pxと840pxの区切り，左右の余白16・24 | Material 3 | 全画面。CSSでは数値の区切りが要るため |
| 4の倍数の間隔，全文字を大文字にしない | Fluent 2 | 全画面 |
| 表の密度，親が間隔を決める方式 | Carbon | 密度は時間割だけ。1週間分を一度に見比べるため |

## 参照した原文

`scripts/guidelines.mjs`（共有スキル）で取得し，読んだページだけを書く。4サイトすべてを載せる。

| 原文 | 読んだ日 | 採用したこと | 採用しなかったことと理由 |
|---|---|---|---|
| [developer.apple.com/design/human-interface-guidelines/layout](https://developer.apple.com/design/human-interface-guidelines/layout) | 2026-12-28 | 重要なものを上に置く。余白とまとまりで関連を示す。幅で構成を決め，機能は変えない。セーフエリアを守る | Liquid Glassの素材。HTMLの画面では標準部品として使えないため |
| [developer.apple.com/design/human-interface-guidelines/branding](https://developer.apple.com/design/human-interface-guidelines/branding) | 2026-12-28 | 色を主操作に絞る。ロゴを置かない。見慣れた部品を使う | 独自の見出し書体。長い日本語を読ませる画面がないため |
| [developer.apple.com/design/human-interface-guidelines/lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) | 2026-12-28 | 見出し，行，脚注のグループ化したリスト。行の文を短くする | なし |
| [developer.apple.com/design/human-interface-guidelines/onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) | 2026-12-28 | 手順を3つに絞る。画面の模型を置かない | 操作しながら学ぶ形。設定がSafari側にあり，アプリ内で再現できないため。代わりに時間割のサンプルを置く |
| [developer.apple.com/design/human-interface-guidelines/sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) | 2026-12-28 | iPhoneでは下から出る面，iPadでは中央の面。「キャンセル」を上端の左，確定を右に置く | つまみと，下へ払って閉じる操作。HTMLでは標準の動きを再現できず，入力中の誤操作で内容を失うため |
| [developer.apple.com/design/human-interface-guidelines/modality](https://developer.apple.com/design/human-interface-guidelines/modality) | 2026-12-28 | 作業を1つに絞り，題名で作業名を示す。閉じる操作を常に見せる | 閉じる前の確認。「キャンセル」は破棄の意思が明らかなため。背後を押して閉じる場合は今後の検討とする |
| [m3.material.io/components/dialogs/guidelines](https://m3.material.io/components/dialogs/guidelines) | 2026-12-28 | 操作は2つまで。長い題名を上端に入れない。確定を端に置く | 操作を下端に置く形。土台のHIGに従うため |
| [fluent2.microsoft.design/components/web/react/core/dialog/usage](https://fluent2.microsoft.design/components/web/react/core/dialog/usage) | 2026-12-28 | 本文を送っても上端を固定する | 操作を下端に置く形。同上 |
| [carbondesignsystem.com/building-blocks/core/components/modal/guidelines](https://carbondesignsystem.com/building-blocks/core/components/modal/guidelines) | 2026-12-28 | 入力が正しくなければ閉じず，その場にエラーを示す。ボタンは動作を表す語にする | 開いた直後に最初の入力欄を選ぶこと。iPhoneではキーボードが内容を隠すため |
| [m3.material.io/foundations/layout/canonical-layouts](https://m3.material.io/foundations/layout/canonical-layouts) | 2026-12-28 | なし（構成の選択肢として確認） | 一覧と詳細を並べる構成。扱う項目が少なく，1列で足りるため |
| [m3.material.io/foundations/layout/breakpoints/overview](https://m3.material.io/foundations/layout/breakpoints/overview) | 2026-12-28 | 600と840の区切り，左右の余白16・24 | 2ペイン。同上 |
| [fluent2.microsoft.design/layout](https://fluent2.microsoft.design/layout) | 2026-12-28 | 4の倍数の間隔，タッチ領域44 | 12列のグリッド。1列のリストと時間割しかないため |
| [fluent2.microsoft.design/typography](https://fluent2.microsoft.design/typography) | 2026-12-28 | 全文字を大文字にしない。左揃え | Webの本文14px。iPhoneで読むためHIGの17を使う |
| [carbondesignsystem.com/building-blocks/foundations/spacing/overview](https://carbondesignsystem.com/building-blocks/foundations/spacing/overview) | 2026-12-28 | 親が間隔を決める。密な区画と余白のある区画を分ける | 160pxまでの大きな間隔。画面が短いため |
| [carbondesignsystem.com/building-blocks/foundations/2x-grid/overview](https://carbondesignsystem.com/building-blocks/foundations/2x-grid/overview) | 2026-12-28 | 時間割は列数を固定し，幅だけを伸縮させる | 16列のグリッド。同上 |

## 使わないもの

次は，内容と無関係に「それらしく」見せる飾りなので使わない。

- グラデーション，光彩，背景のぼかし
- カードやボタンの影（影はダイアログだけ）
- 見出しの上の小さな英字（SETUP，FAQなど）
- 丸で囲んだ番号，意味のない絵文字や記号
- 左端だけ色を付けた角丸のカード，カードの中のカード
- 内容を足さない宣伝文句や大きな見出し帯

## 原則

1. 面を付けたボタンは，1画面に主操作の1個だけ。ほかの操作は，リストの行か文字で示す。
2. 説明は1つのまとまりに脚注1〜2個まで。同じ案内を2か所に置かない。
3. 資格情報と広告についての説明を，省いたり隠したりしない。
4. iPhone縦で完成させてから，iPadとデスクトップへ広げる。

## レイアウト

- 設定ガイドとサポートサイト，規約は最大680px，ポップアップは420pxの1列。時間割は最大1080px。
- サポートサイトと規約は読むためのページなので，面や枠を使わず，文字の大きさと余白だけで区切る。
- 時間割は，どの幅でも1週間を横スクロールなしで収める。区切りは横線だけにする。
- リストの見出しと脚注は，行の文字と左端をそろえる。区切り線は文字の左端から引く。
- 要素間の余白は親の`gap`で決め，セーフエリアを守る。
- 見出しは，句読点と`<wbr>`の位置だけで折り返す。

## 部品

| 部品 | 規則 |
|---|---|
| 主ボタン | 高さ50，`primary`の単色 |
| リストの行 | 高さ44以上，`surface`，角丸`medium`。移動する行は右に山形，その場で動く行は`accent`の文字 |
| 削除 | リストの行で，文字だけ`danger` |
| 入力欄 | リストの行の右側に置き，枠を付けない。文字は17。16未満ではiOSが入力時に画面を拡大する |
| 学期の切替 | 文字と下線。選択中は`text`の色 |
| 時間割のコマ | 利用者が選んだ色を28%で敷く。枠，影，色の縦線を付けない |
| 編集画面 | 600px未満は下から出るシート，それ以上は中央。上端に，左「キャンセル」，中央に作業名，右「保存」（太字）を固定する。長い科目名は本文の先頭に置く。エラーは上端の直下に出す。削除は本文の行にし，上端に並べない。キーボードが出たら，見えている範囲に収める |
| フォーカス | 3pxの輪郭線を2px離す |

ダークモードは，設定ガイド，ポップアップ，サポートサイト，規約が対応する。時間割は，差し込み先のMoodleに合わせてライトだけとする。

## 例外

- 時間割の科目名は高さ28px以上，「編集」は32px以上とする。44pxにすると1コマが高くなり，一覧性が落ちるためである。HIGの最小値28ptは満たす。`tap-target`の`warn`は，この2種類と編集画面の選択欄（行全体は44px）だけを許容する。
- iPhoneの時間割のコマの中は11px（`micro`）とする。HIGの最小値11ptに合わせ，1週間を画面幅に収めるためである。
- 日本語の複数行の文章は，行の高さを1.55〜1.65とする。HIGの行送り（17/22）は欧文が前提で，日本語では詰まって見えるためである。

## 確認の手順

```powershell
$skill = Join-Path $HOME '.claude/skills/frontend-design-system'
node "$skill/scripts/guidelines.mjs" dialogs  # 設計の前に，画面に合う話題の原文を取得して読む
node "$skill/scripts/guidelines.mjs" --check
node "$skill/scripts/tokens.mjs" build      # design/tokens.jsonを変えたとき
node "$skill/scripts/tokens.mjs" lint
node "$skill/scripts/tokens.mjs" check
python -X utf8 scripts/prepare_release_resources.py   # extension/とdocs/をアプリへ反映する
node "$skill/scripts/render-check.mjs"
node --test
```

`.cache/design-review/`の一覧画像と個別の画像を目で見る。問題があれば直し，`error 0`で，かつ見た目にも問題がなくなるまで繰り返す。画面や状態を増やしたら`design/pages.json`へ加える。PCのChromeで確かめた後，リリース前には実機のSafariとアプリでも確かめる。

## トークン

<!-- design-tokens:start design/tokens.json から生成 -->

### カラー

| 変数 | ライト | ダーク | 用途 |
|---|---|---|---|
| `--color-background` | `#f2f2f7` | `#000000` | リストの地（iOSのグループ化した背景） |
| `--color-surface` | `#ffffff` | `#1c1c1e` | リストの面。サポートサイトではページの地 |
| `--color-fill` | `#e9e9ee` | `#2c2c2e` | 副ボタン，切替の溝 |
| `--color-text` | `#000000` | `#ffffff` | 見出しと本文 |
| `--color-text-muted` | `#636368` | `#aeaeb2` | 説明，補足，リストの見出し |
| `--color-separator` | `#d1d1d6` | `#38383a` | 行の区切り |
| `--color-accent` | `#7a4a2b` | `#dba877` | 押せる文字だけ。飾りや小見出しに使わない |
| `--color-primary` | `#6b4226` | `#8a5a38` | 主ボタンの面。1画面に1個 |
| `--color-on-primary` | `#ffffff` | （同じ） | 主ボタンの文字 |
| `--color-danger` | `#c4161c` | `#ff6961` | 削除，エラー |

### フォント

| 変数 | 値 | 用途 |
|---|---|---|
| `--font-sans` | `-apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", sans-serif` | すべての画面。独自フォントは使わない |

### 文字

| 変数の接頭辞 | サイズ | 行の高さ | 太さ | 用途 |
|---|---|---|---|---|
| `--type-large-title-*` | 2.125rem | 1.2 | 700 | 画面名（34）。1画面に1回 |
| `--type-title1-*` | 1.75rem | 1.25 | 700 | 規約のページ名（28） |
| `--type-title2-*` | 1.375rem | 1.3 | 700 | サポートサイトの節（22） |
| `--type-title3-*` | 1.25rem | 1.3 | 600 | 時間割とダイアログの見出し（20） |
| `--type-headline-*` | 1.0625rem | 1.4 | 600 | 強調する行，主ボタン（17） |
| `--type-body-*` | 1.0625rem | 1.65 | 400 | 本文，入力欄（17） |
| `--type-subhead-*` | 0.9375rem | 1.6 | 400 | 行の説明（15） |
| `--type-dense-*` | 0.875rem | 1.45 | 400 | 時間割の表と編集画面だけ（14）。密度を優先する |
| `--type-footnote-*` | 0.8125rem | 1.55 | 400 | リストの見出しと脚注（13） |
| `--type-caption-*` | 0.75rem | 1.4 | 400 | 時間割の時刻と教室（12） |
| `--type-micro-*` | 0.6875rem | 1.3 | 400 | iPhoneの時間割のコマの中だけ（11）。これより小さくしない |

### 間隔

| 変数 | 値 | 用途 |
|---|---|---|
| `--space-1` | `4px` | 行の題名と説明 |
| `--space-2` | `8px` | アイコンと文字，部品内 |
| `--space-3` | `12px` | 行の上下 |
| `--space-4` | `16px` | 行の左右，画面の左右（compact） |
| `--space-6` | `24px` | 画面の左右（medium以上） |
| `--space-8` | `32px` | リストのまとまりの間 |
| `--space-10` | `40px` | 大きなまとまりの間 |
| `--space-12` | `48px` | 節の上下（compact） |
| `--space-16` | `64px` | 節の上下（medium以上） |
| `--space-half` | `2px` | 時間割のコマどうしの隙間だけ |

### 角丸

| 変数 | 値 | 用途 |
|---|---|---|
| `--radius-small` | `6px` | 時間割のコマ |
| `--radius-medium` | `12px` | リスト，主ボタン |
| `--radius-large` | `16px` | 下から出るシートの上端 |
| `--radius-full` | `999px` | 切替 |

### 影

| 変数 | ライト | ダーク | 用途 |
|---|---|---|---|
| `--shadow-modal` | `0 12px 40px rgba(0, 0, 0, 0.24)` | （同じ） | ダイアログだけ。リストやボタンには影を付けない |

### 部品の大きさ

| 変数 | 値 | 用途 |
|---|---|---|
| `--size-tap` | `44px` | 行，ボタン，入力欄の最小の高さ |
| `--size-button` | `50px` | 主ボタンの高さ |

### グリッド

| 変数 | 値 | 用途 |
|---|---|---|
| `--grid-reading` | `680px` | 文章とアプリ画面の最大幅 |
| `--grid-form` | `420px` | 機能拡張のポップアップの最大幅 |
| `--grid-content` | `1080px` | サポートサイトの最大幅 |

### ブレークポイント

| 名前 | 最小幅 | 列 | 左右の余白 | 列の間 | 使い方 |
|---|---|---|---|---|---|
| compact | 0 | 4 | 16px | 16px | iPhone縦，iPadの狭い分割表示。1列 |
| medium | 600px | 8 | 24px | 24px | iPad縦。1列を基本に余白を広げる |
| expanded | 840px | 12 | 24px | 24px | iPad横，デスクトップ。2〜3列 |

<!-- design-tokens:end -->
