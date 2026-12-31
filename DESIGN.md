# WasePlusのデザイン規則

画面を作る・直す前に読む。値の原本は`design/tokens.json`である。

## 製品

| 項目 | 内容 |
|---|---|
| 業務の場面 | 授業の前や移動中に，Moodleへのログインと時間割の確認を短時間で済ませる。設定は導入時に1回だけ行う |
| 利用者 | 早稲田大学の学生 |
| 端末 | 主にiPhone，次にiPad。サポートサイトはPCでも見られる |
| 技術 | HTML，CSS，JavaScript。`WKWebView`の設定ガイド，Safari機能拡張のポップアップ，Moodleのページに差し込む時間割，GitHub Pagesのサポートサイト |

## 体系

**土台は`apple`（Apple Human Interface Guidelines）とする。** iPhoneの設定アプリとSafariを行き来しながら使う製品なので，OSと同じ文字，操作領域，リストの形にすると迷いにくい。

| サイト | 判断 | 理由 |
|---|---|---|
| `apple` | 土台。文字，部品の大きさ，色，構成に使う | 利用する端末とOSに一致する |
| `fluent` | **間隔，角丸，影だけ**使う | HIGに数値がない。Fluent 2の間隔は，iOSでもポイントとしてそのまま使えると明記されている |
| `m3` | **画面幅の区切りと左右の余白だけ**使う | HIGは「狭い」「広い」の区分だけで，CSSに要る数値がない |
| `carbon` | 値は使わない | 大量のデータを扱う業務アプリ向けで，この製品の場面と合わない。間隔はFluent 2に決めたため，2つの尺度を混ぜない |

`tokens.mjs check`が，項目ごとの出典が1つであることと，値がその出典にあることを調べる。

### 読んだ公式ページ

| ページのURL | 読了の印 | 読んで決めたこと |
|---|---|---|
| https://developer.apple.com/design/human-interface-guidelines/design-principles | 24d161 | 役割のない要素を除く。何を保存し何に使うかを画面で説明する。同じ種類の部品は同じ見た目と動きにする |
| https://developer.apple.com/design/human-interface-guidelines/layout | 84fad2 | 大事なものを上に置く。余白，面，区切り線でまとまりを示す。幅が変わっても機能を変えない。セーフエリアを守る |
| https://developer.apple.com/design/human-interface-guidelines/lists-and-tables | c5b5b7 | 設定ガイド，ポップアップ，編集画面は，見出しと脚注を持つグループ化したリストで組む。移動する行だけに山形を付ける。行の文は短くする |
| https://developer.apple.com/design/human-interface-guidelines/sheets | 516bb6 | 「キャンセル」を上端の左，「保存」を上端の右に置く。iPadでは中央に出し，背後を暗くする。払って閉じる操作は，HTMLで標準の動きを再現できないため採用しない |
| https://developer.apple.com/design/human-interface-guidelines/text-fields | e1b906 | ポップアップや編集画面の入力欄は，プレースホルダーだけに頼らず独立した見出しラベルを上段に置き，320px幅でも長いメールアドレスが途切れない十分な幅を確保する |
| https://developer.apple.com/design/human-interface-guidelines/toggles | 241ae2 | iOS/iPadOSのリスト行のオン／オフ切替にはチェックボックスではなくスイッチを使い，ポップアップと時間割編集モーダルで同じ見た目・操作に統一する |
| https://developer.apple.com/design/human-interface-guidelines/color | 91b860 | 同じ色を異なる役割に使わない。グループ化した背景と面，区切り線で階層を示し，選択状態やスイッチは色だけでなく形でも区別する |
| https://developer.apple.com/design/human-interface-guidelines/dark-mode | 2c3c67 | 本体アプリとポップアップはライト・ダーク両対応とし，文字と操作要素のコントラストを保つ。下部の広告枠も地の色に合わせ，セパレーターで本文と区切る |
| https://m3.material.io/foundations/layout/grids-spacing/spacing | 2b557a | 同じ関係には同じ間隔を使う。行の先頭の番号をそろえる。操作は，影響する内容の近くに置く |
| https://m3.material.io/foundations/layout/breakpoints/overview | f095a2 | 600と840の区切りを使う。600未満と600〜839は1つの領域にする。840以上で推奨される2つの領域は，並べる内容がないため採用しない |
| https://carbondesignsystem.com/building-blocks/foundations/spacing/overview | b0478a | 間隔は親が決める。一部は密でも，画面全体は混ませない。数値はFluent 2に統一するため使わない |
| https://carbondesignsystem.com/building-blocks/foundations/2x-grid/overview | 4d2cd3 | 時間割は列数を固定し，幅だけを伸縮させる。複数の要素がそろう線を作る。16列のグリッドは，1列の画面に合わないため使わない |
| https://fluent2.microsoft.design/layout | 78ab9a | 間隔の尺度を使う（iOSではポイントとして使えると明記されている）。文章の画面は，左右に余白を取った1列にする |
| https://fluent2.microsoft.design/shapes | e27ef8 | 角丸の4，8，12を使う。画面の端に接するシートの下側は丸めない |

## 規則

### グリッドと画面幅

- すべての画面を1つの領域（1列）で組む。扱う項目が少なく，840px以上でも2つに分ける理由がない。
- 左右の余白は，600px未満で16，600px以上で24とする。
- 最大幅は，読む画面が680，ポップアップとダイアログが420，時間割が1080とし，中央に置く。
- 時間割は列数（曜日）を固定し，幅だけを伸縮させる。どの幅でも横にスクロールさせない。
- セーフエリアを守る。

### 間隔と余白

| 関係 | 値 |
|---|---|
| 題名と説明 | 4 |
| 部品の中，見出しとリスト | 8 |
| 行の上下 | 12 |
| 行の左右 | 16 |
| 部品の間 | 24 |
| まとまりの間 | 32 |
| サポートサイトの節の間 | 48 |

- 間隔は親の`gap`で決め，部品に外側の余白を持たせない。
- サポートサイトと規約は，枠や面を使わず，余白と文字の大きさだけで区切る。

### 整列

- 文字は左揃えにする。ボタンの文字とダイアログの題名だけ中央に置く。
- リストの見出しと脚注は，行の文字と左端をそろえる。区切り線も文字の左端から引く。
- 手順の番号は同じ位置に置き，説明は番号の右に字下げする。

### 視覚的な階層

- 画面名，まとまりの見出し，行，説明の順に，大きさ，太さ，色で差を付ける。書体は1種類とする。
- 塗りつぶしたボタンは，1画面に主な操作の1個だけとする。
- 茶色は，主ボタンと押せる文字にだけ使う。
- 役割のない装飾（グラデーション，影，飾りの記号）を置かない。影はダイアログだけに使う。

### 部品

| 部品 | 規則 |
|---|---|
| リストの行 | 高さ44以上，角丸12の面にまとめる。移動する行は右に山形，その場で動く行は茶色の文字 |
| 主ボタン | 高さ44以上，角丸12，単色 |
| 入力欄 | ラベルを上段，入力欄を下段に縦積みし，320px幅でも長いメールアドレスが収まる全幅を取る。文字は17 |
| トグルスイッチ | iOSのリスト行はチェックボックスではなく51×31のスイッチに統一する |
| ダイアログ | 上端に，左「キャンセル」，中央に作業名，右「保存」を固定する。長い科目名は本文に置き，エラーは上端のすぐ下に出す |
| 時間割のコマ | 利用者が選んだ色の面。枠と影は付けない |

## 例外

- 日本語の複数行の文章は，行の高さを1.55〜1.65にする。HIGの行送り（約1.3倍）では詰まって見えるため。
- 時間割のコマの中は，文字を11（600px未満），押せる領域を28にする。どちらもHIGの最小値で，1週間を一度に見比べるために密度を優先する。`shots.mjs`の`target`の`warn`は，このコマの中と，行全体が44ある選択欄だけを許す。
- 時間割はライトだけとする。差し込み先のMoodleがダークモードに対応していないため。
- 色の面を作る`color-mix`と，ダイアログの背後の幕は，CSSに直接書く。

## 受け入れ確認

```powershell
$skill = Join-Path $HOME '.claude/skills/frontend-design-system'
node "$skill/scripts/docs.mjs"             # 作る前に，公式文書を取得して読む
node "$skill/scripts/tokens.mjs" build     # design/tokens.jsonを変えたとき
node "$skill/scripts/tokens.mjs" check
python -X utf8 scripts/prepare_release_resources.py   # extension/とdocs/をアプリへ反映する
node "$skill/scripts/shots.mjs"
node --test
```

`.cache/design-shots/`の画像を開き，次の5項目を順に確かめる。1つでも不合格なら，直して撮り直す。

1. **レイアウト**：主な操作が最初に目に入り，あふれや重なりがない。
2. **整列**：題名，見出し，リスト，脚注の左端がそろう。
3. **余白**：上の表のとおりに，関係の近さが間隔に表れている。
4. **視覚的な階層**：画面名，見出し，本文の差が分かり，塗りつぶしたボタンが1個だけである。
5. **モバイル対応**：320pxと390pxですべての機能が使え，「保存」がいつも見える。

画面や状態を増やしたら`design/screens.json`に加える。リリース前には，実機のSafariとアプリでも同じ5項目を確かめる。

## Design Tokens

<!-- <design-tokens> design/tokens.json から生成 -->

### 書体

出典：`apple` typography

| 変数 | 値 | 用途 |
|---|---|---|
| `--font-sans` | `-apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", sans-serif` | システムの書体だけを使う |

### 文字

出典：`apple` typography（iOS，標準サイズ）

| 変数 | 大きさ | 行の高さ | 太さ | 用途 |
|---|---|---|---|---|
| `--type-large-title-*` | 34 | 1.2 | 700 | 画面名。1画面に1回 |
| `--type-title2-*` | 22 | 1.3 | 700 | サポートサイトの節，ポップアップの画面名 |
| `--type-title3-*` | 20 | 1.3 | 700 | 時間割とダイアログの本文見出し |
| `--type-headline-*` | 17 | 1.3 | 600 | 主ボタン，ダイアログの題名，小見出し |
| `--type-body-*` | 17 | 1.65 | 400 | 本文，リストの行，入力欄。1行だけの行では headline の行の高さを使う |
| `--type-subhead-*` | 15 | 1.6 | 400 | 行の説明，リストの見出し，時間割の操作 |
| `--type-footnote-*` | 13 | 1.55 | 400 | 脚注，曜日，時間割のコマ（600px以上） |
| `--type-caption1-*` | 12 | 1.35 | 400 | 時間割の時刻，教室 |
| `--type-caption2-*` | 11 | 1.3 | 400 | 時間割のコマ（600px未満）。最小の大きさ |

### 間隔

出典：`fluent` layout（Global spacing ramp）

| 変数 | 値 | 用途 |
|---|---|---|
| `--space-2` | `2px` | 時間割のコマの隙間 |
| `--space-4` | `4px` | 題名と説明の間 |
| `--space-8` | `8px` | 部品の中，見出しとリストの間 |
| `--space-12` | `12px` | 行の上下 |
| `--space-16` | `16px` | 行の左右，画面の左右（compact） |
| `--space-24` | `24px` | 部品の間，画面の左右（medium以上） |
| `--space-32` | `32px` | まとまりの間 |
| `--space-40` | `40px` | 画面の上下 |
| `--space-48` | `48px` | サポートサイトの節の間，番号付きの行の字下げ |
| `--space-56` | `56px` | サポートサイトの下端 |

### 角丸

出典：`fluent` shapes

| 変数 | 値 | 用途 |
|---|---|---|
| `--radius-medium` | `4px` | 文字だけのボタンのフォーカス枠 |
| `--radius-large` | `8px` | 時間割のコマ |
| `--radius-x-large` | `12px` | リスト，主ボタン，ダイアログ |
| `--radius-full` | `999px` | 切替スイッチ |

### 部品の大きさ

出典：`apple` accessibility，buttons

| 変数 | 値 | 用途 |
|---|---|---|
| `--size-target` | `44px` | 行，ボタン，入力欄の高さ。標準の大きさ |
| `--size-target-min` | `28px` | 時間割のコマの中だけ。最小の大きさ |

### 画面幅の区切り

出典：`m3` foundations/layout/breakpoints

| 変数 | 値 | 用途 |
|---|---|---|
| medium | `600px` | 左右の余白を24にする。ダイアログを中央に置く |
| expanded | `840px` | この製品では構成を変えない（1つの領域のまま） |

### 色

出典：`apple` color，branding

| 変数 | 値 | ダーク | 用途 |
|---|---|---|---|
| `--color-background` | `#f2f2f7` | `#000000` | リストの地（iOSのグループ化した背景） |
| `--color-surface` | `#ffffff` | `#1c1c1e` | リストの面。サポートサイトではページの地 |
| `--color-fill` | `#e9e9ee` | `#2c2c2e` | 副ボタン，切替の溝 |
| `--color-text` | `#000000` | `#ffffff` | 見出しと本文 |
| `--color-text-muted` | `#636368` | `#aeaeb2` | 説明，補足，リストの見出し |
| `--color-separator` | `#d1d1d6` | `#38383a` | 行の区切り |
| `--color-accent` | `#7a4a2b` | `#dba877` | 押せる文字だけ。飾りや小見出しに使わない |
| `--color-primary` | `#6b4226` | `#8a5a38` | 主ボタンの面。1画面に1個 |
| `--color-on-primary` | `#ffffff` | 同じ | 主ボタンの文字 |
| `--color-danger` | `#c4161c` | `#ff6961` | 削除，エラー |

### 影

出典：`fluent` elevation（Shadow 64）

| 変数 | 値 | 用途 |
|---|---|---|
| `--shadow-dialog` | `0 32px 64px rgba(0, 0, 0, 0.24), 0 0 8px rgba(0, 0, 0, 0.2)` | ダイアログだけ |

### 最大幅

出典：`product`。公式文書は最大幅の数値を示していない。1行を全角40字前後に収める幅から決めた

| 変数 | 値 | 用途 |
|---|---|---|
| `--width-reading` | `680px` | 設定ガイド，サポートサイト，規約 |
| `--width-form` | `420px` | ポップアップ，ダイアログ |
| `--width-table` | `1080px` | 時間割 |

<!-- </design-tokens> -->
