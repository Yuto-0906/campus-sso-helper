# WasePlus 開発の指示

製品の概要と構成は`README.md`を参照する。

## 画面の変更

画面（HTML，CSS，表示にかかわるJavaScriptやSwift）を作る・直す前に，必ず`DESIGN.md`を読む。変更後は，`DESIGN.md`の「確認の手順」に従ってモバイル，タブレット，デスクトップで描画し，画像を見て，問題を直してから完了とする。スキルが使えるツールでは`frontend-design-system`を使う。

- 色や寸法を直書きせず，`design/tokens.json`のトークンを使う。
- `extension/`と`docs/`が原本である。アプリ内の複製（`Resources/legal/`，`Resources/demo/timetable*`，機能拡張の`Resources/`）は`scripts/prepare_release_resources.py`で反映し，直接編集しない。
