# WasePlusのデザイン仕様

画面を作る・直す前に必ず読む。値の原本は`design/tokens.json`で，末尾の表とCSSの変数はそこから生成する。

## 製品と利用者

- 製品：Waseda Moodleへのログインを補助し，時間割を表示するiPhone・iPad向けの非公式Safari機能拡張と，その設定ガイドを載せた包含アプリ。
- 利用者：早稲田大学の学生。授業の前や移動中に，主にiPhoneで，短時間だけ使う。設定ガイドは導入時に1回読む。
- 技術：HTML，CSS，JavaScript（`WKWebView`とSafari拡張のポップアップ）。サポートサイトは静的HTML（GitHub Pages）。
- 印象：落ち着いた，親しみやすい，信頼できる。クリーム色とココア色を基調とし，早稲田大学の公式アプリと誤認される表現を避ける。

## 土台とする体系

**Apple Human Interface Guidelinesを土台とする。** iPhone・iPad専用で，設定アプリやSafariの画面と行き来しながら使うため，文字，操作領域，余白をOSにそろえると，手順を迷わず追える。独自フォントを使わず，`WKWebView`でもシステムフォントがそのまま使える。

| 借りるもの | 体系 | 使う場所と理由 |
|---|---|---|
| 600pxと840pxの区切り，左右の余白16・24 | Material 3 | 全画面。HIGのサイズクラスはCSSで直接使えず，数値の区切りが要るため |
| 4の倍数の間隔 | Fluent 2 | 全画面。HIGは間隔の尺度を示していないため |
| 表の密度，親が間隔を決める方式 | Carbon | 密度は時間割と編集画面だけ。1週間分を一度に見比べるため |

## 原則

1. 次に押すものを1つに絞る。塗りつぶしと強い影は，1つのまとまりに主ボタン1個だけとする。
2. 手順は，番号，見出し，説明，画面の例の順に並べる。
3. 資格情報と広告についての説明を，小さくしたり隠したりしない。
4. iPhone縦で完成させてから，iPadとデスクトップへ広げる。

## レイアウト

- アプリと規約の画面は，最大680pxの1列とし，どの幅でも中央に置く。見出し帯，本文，フッターの左端をそろえる。
- サポートサイトは最大1080px。手順は840px以上で3列，それ未満で1列。よくある質問は600px以上で2列とし，奇数なら最後を全幅にする。
- 時間割は，狭い画面で表の中だけを横スクロールさせ，ページ全体は動かさない。
- 要素間の余白は親の`gap`で決める。アプリの画面はセーフエリアを守る。
- 見出しは，句読点と`<wbr>`の位置だけで折り返す。文節の切れ目に`<wbr>`を入れる。

## 部品

| 部品 | 規則 |
|---|---|
| 主ボタン | 高さ50，`primary`から`primary-strong`へのグラデーション，文字は`on-primary` |
| 副ボタン | 高さ44以上，`accent-soft`の面と`accent-border`の枠，文字は`text` |
| 削除 | 副ボタンの形で，文字だけ`danger`。主ボタンにしない |
| カード | `surface`，角丸`large`，枠1px，影`card`。内側は20，600px以上で24 |
| カード内の枠 | 角丸`medium`，その中の行は`small`。外側より小さくする |
| 入力欄 | 高さ44以上，文字17。16未満ではiOSが入力時に画面を拡大する |
| 単独のリンク | 高さ44以上の領域を持たせる。文中のリンクは下線だけでよい |
| 編集画面 | 600px以下は下から出るシート，それより広ければ中央。「保存」は下端に固定する |
| フォーカス | 3pxの輪郭線を2px離す。色だけで示さない |

ダークモードは，アプリの設定ガイドと拡張のポップアップが対応する。サポートサイト，規約，時間割はライトだけとする。

## 例外

- 時間割の色は，差し込み先のMoodleに合わせた青系を`extension/timetable.css`に直接書く。主な文字は14px（`dense`）とする。
- 時間割の科目名と「編集」は，高さ32px以上とする。44pxにすると1コマが高くなり，一覧性が落ちるためである。HIGの最小値28ptは満たす。`render-check.mjs`の`tap-target`の`warn`はこの2種類だけを許容する。
- 日本語の複数行の文章は，行の高さを1.55〜1.65とする。HIGの行送り（17/22）は欧文が前提で，日本語では詰まって見えるためである。

## 確認の手順

```powershell
$skill = Join-Path $HOME '.claude/skills/frontend-design-system'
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
| `--color-background` | `#f7f2e8` | `#17120f` | 画面の地 |
| `--color-surface` | `#fffcf7` | `#241c18` | カード，ボタンの面 |
| `--color-surface-muted` | `#f3eadf` | `#2e241e` | 入力欄，注意書きの面 |
| `--color-text` | `#241c17` | `#fff8ee` | 見出しと本文 |
| `--color-text-muted` | `#65594e` | `#c7b8aa` | 説明文，注記 |
| `--color-border` | `#d8c7b5` | `#4b3a31` | 区切り線，枠 |
| `--color-accent` | `#6f4e37` | `#d2b48c` | リンク，番号，選択中の印 |
| `--color-accent-soft` | `#eadac7` | `#3a2b23` | 副ボタン，番号の面 |
| `--color-accent-border` | `#c8ae90` | `#80634f` | 副ボタンの枠 |
| `--color-primary` | `#6f4e37` | `#805e45` | 主ボタンの面 |
| `--color-primary-strong` | `#4b3428` | `#5e4334` | 主ボタンの濃い側 |
| `--color-on-primary` | `#fffaf3` | （同じ） | 主ボタンと濃い見出し帯の文字 |
| `--color-danger` | `#8b3f35` | `#e29386` | 削除，エラー |
| `--color-hero-start` | `#261c17` | （同じ） | サポートサイトの見出し帯（端） |
| `--color-hero-middle` | `#5a4032` | （同じ） | サポートサイトの見出し帯（中央） |
| `--color-hero-muted` | `#e3d6c6` | （同じ） | 見出し帯の説明文 |
| `--color-hero-accent` | `#e0c4a0` | （同じ） | 見出し帯の小見出し |
| `--color-glow` | `rgba(197, 163, 124, 0.24)` | `rgba(210, 180, 140, 0.16)` | 背景の淡い光，まとまりの面 |
| `--color-focus` | `#6f4e37` | `#d2b48c` | フォーカスの輪郭線 |

### フォント

| 変数 | 値 | 用途 |
|---|---|---|
| `--font-sans` | `-apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic", sans-serif` | すべての画面。独自フォントは使わない |

### 文字

| 変数の接頭辞 | サイズ | 行の高さ | 太さ | 用途 |
|---|---|---|---|---|
| `--type-display-*` | clamp(1.75rem, 8.5vw, 3.5rem) | 1.2 | 700 | サポートサイトの見出し帯だけ |
| `--type-title1-*` | 1.75rem | 1.25 | 700 | 画面名（28） |
| `--type-title2-*` | 1.375rem | 1.3 | 700 | Webの節見出し（22） |
| `--type-title3-*` | 1.25rem | 1.3 | 600 | アプリのカード見出し（20） |
| `--type-headline-*` | 1.0625rem | 1.4 | 600 | 項目見出し，ボタン（17） |
| `--type-body-*` | 1.0625rem | 1.65 | 400 | 本文，入力欄（17） |
| `--type-subhead-*` | 0.9375rem | 1.6 | 400 | 補足説明（15） |
| `--type-dense-*` | 0.875rem | 1.45 | 400 | 時間割の表と編集画面だけ（14）。密度を優先する |
| `--type-footnote-*` | 0.8125rem | 1.55 | 400 | 注記，免責（13） |
| `--type-caption-*` | 0.75rem | 1.4 | 600 | 小見出し，状態の札（12） |

### 間隔

| 変数 | 値 | 用途 |
|---|---|---|
| `--space-1` | `4px` | 見出しと直下の説明 |
| `--space-2` | `8px` | アイコンと文字，部品内 |
| `--space-3` | `12px` | 部品どうし |
| `--space-4` | `16px` | カード間，compactの左右余白 |
| `--space-5` | `20px` | カードの内側（compact） |
| `--space-6` | `24px` | カードの内側と左右余白（medium以上） |
| `--space-8` | `32px` | まとまりの間 |
| `--space-10` | `40px` | 大きなまとまりの間 |
| `--space-12` | `48px` | 節の上下（compact） |
| `--space-16` | `64px` | 節の上下（medium以上） |
| `--space-20` | `80px` | 見出し帯の下 |

### 角丸

| 変数 | 値 | 用途 |
|---|---|---|
| `--radius-small` | `8px` | カード内の行，小さな画像 |
| `--radius-medium` | `12px` | ボタン，入力欄，内側の枠 |
| `--radius-large` | `20px` | カード |
| `--radius-full` | `999px` | 番号，状態の札，切替 |

### 影

| 変数 | ライト | ダーク | 用途 |
|---|---|---|---|
| `--shadow-card` | `0 1px 2px rgba(76, 52, 39, 0.08), 0 8px 24px rgba(76, 52, 39, 0.08)` | `0 1px 2px rgba(0, 0, 0, 0.3)` | カード |
| `--shadow-raised` | `0 2px 4px rgba(76, 52, 39, 0.12), 0 8px 16px rgba(76, 52, 39, 0.16)` | `0 2px 4px rgba(0, 0, 0, 0.4)` | 主ボタン。1画面で最も強い影 |

### 部品の大きさ

| 変数 | 値 | 用途 |
|---|---|---|
| `--size-tap` | `44px` | 操作できる要素の最小の高さと幅 |
| `--size-button` | `50px` | 主ボタンの高さ |
| `--size-step` | `32px` | 手順の番号 |
| `--size-app-icon` | `72px` | 画面上部のアプリアイコン |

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
