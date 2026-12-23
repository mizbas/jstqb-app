# テスト仕様書ドリル

JSTQB Foundation Levelの学習アプリ（Web、非公式）。登録なし、記録は端末内（`jstqb-fl-v1`）。全6章、200問。

| 場所 | 役割 |
|---|---|
| `data/ch1.js`から`data/ch6.js` | 章ごとのレッスン、問題、図、模試の配分 |
| `engine.js` | 出題、採点、復習日、苦手、模試、記録の読み込み、電卓 |
| `app.js` / `app.css` | 画面 |

テスト: `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc test.js`

動かす: `python3 -m http.server 8141 --bind 127.0.0.1` のあと http://localhost:8141

公開用のファイルを変えたら `sw.js` の `C` の番号を上げる。
