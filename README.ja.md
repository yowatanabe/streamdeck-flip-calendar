# Stream Deck 日めくりカレンダー

[English](README.md)

キーを押すと今日の日付に更新する日めくりカレンダーです。押さない限り、翌日になっても再起動しても日付を保持します。

| 平日 | 土曜日 | 日曜日 | 祝日 |
|---|---|---|---|
| ![](docs/images/weekday.svg) | ![](docs/images/saturday.svg) | ![](docs/images/sunday.svg) | ![](docs/images/holiday.svg) |

## 特徴

- 白背景、平日は黒、土曜日は青、日曜日・日本の祝日は赤。祝日を優先します。
- 初回表示時のみ当日で初期化し、以降はキー押下時だけ更新します。キーごとに日付を保存します。
- PCのローカル日付を利用。定期実行・外部実行時依存なし。
- 初回配置またはキー押下時に、キャッシュ未取得・30日経過・対象年未収録なら[内閣府公式祝日CSV](https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv)を取得します。通信失敗時はキャッシュまたは同梱の2026〜2027年データを使用します。未収録年は土日のみ確実に判定できます。キャッシュは `~/Library/Application Support/StreamDeckFlipCalendar/holidays.json` に保存します。
- 再起動時は保存した日付と祝日色を復元し、通信や日付更新を行いません。

## インストール

macOS 13以降、Stream Deck 7.1以降が必要です。リリース公開後にインストーラーをダウンロードし、Daily Calendar をキーに配置します。開発時は公式Elgato CLIでプラグインディレクトリをリンクできます。

Node.js 24で `node --test tests/*.test.js` を実行してテストできます。[リリース手順](docs/release.md)を参照してください。

MIT License.
