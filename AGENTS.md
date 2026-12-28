# WasePlus 開発の指示

製品の概要と構成は`README.md`を参照する。

## 画面の変更

画面（HTML，CSS，表示にかかわるコード）を作る・直すときは，コードを書く前に次を行う。

1. `DESIGN.md`を読む。
2. 公式文書を取得し，`.cache/design-docs/`に保存されたファイルを開いて読む。文言だけの変更なら省いてよい。

   ```shell
   node ~/.claude/skills/frontend-design-system/scripts/docs.mjs
   ```

   扱う部品のページは`apple:sheets`のように続けて指定する。`DESIGN.md`や要約は，公式文書の代わりにならない。

作り終えたら，`DESIGN.md`の「受け入れ確認」を実行し，画像を見て，合格するまで直す。スキルが使えるツールでは`frontend-design-system`を使う。

- 色や寸法を直書きせず，`design/tokens.json`のトークンを使う。
- `extension/`と`docs/`が原本である。アプリ内の複製（`Resources/legal/`，`Resources/demo/timetable*`，機能拡張の`Resources/`）は`scripts/prepare_release_resources.py`で反映し，直接編集しない。
