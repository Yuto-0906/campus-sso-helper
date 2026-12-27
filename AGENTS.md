# WasePlus 開発の指示

製品の概要と構成は`README.md`を参照する。

## 画面の変更

画面（HTML，CSS，表示にかかわるJavaScriptやSwift）を作る・直す・見直すときは，コードを書く前に，次を順に行う。

1. `DESIGN.md`を読む。
2. 4つの公式サイト（Apple HIG，Material 3，Fluent 2，Carbon）の原文を取得する。話題は`look`，`typography`，`color`，`lists`，`actions`，`forms`，`dialogs`，`onboarding`，`accessibility`から，画面に合うものを選ぶ。

   ```shell
   node ~/.claude/skills/frontend-design-system/scripts/guidelines.mjs dialogs,forms
   ```

3. `.cache/guidelines/`に保存されたファイルを**開いて読む**。`DESIGN.md`の「参照した原文」やスキルの要約は，原文の代わりにならない。文言や数pxの修正だけなら，2と3は省いてよい。
4. 読んだページと，採用したこと，採用しなかったことを`DESIGN.md`の「参照した原文」に書く。

変更後は，`DESIGN.md`の「確認の手順」に従ってモバイル，タブレット，デスクトップで描画し，画像を見て，問題を直してから完了とする。スキルが使えるツールでは`frontend-design-system`を使う。

- 色や寸法を直書きせず，`design/tokens.json`のトークンを使う。
- `extension/`と`docs/`が原本である。アプリ内の複製（`Resources/legal/`，`Resources/demo/timetable*`，機能拡張の`Resources/`）は`scripts/prepare_release_resources.py`で反映し，直接編集しない。
