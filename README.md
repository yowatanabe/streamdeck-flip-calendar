# Stream Deck Flip Calendar

[日本語](README.ja.md)

A manual daily calendar for Elgato Stream Deck. Press the key to jump to today's date. Until then, the previous date stays visible, even after restarting Stream Deck.

| Weekday | Saturday | Sunday | Japanese holiday |
|---|---|---|---|
| ![](docs/images/weekday.svg) | ![](docs/images/saturday.svg) | ![](docs/images/sunday.svg) | ![](docs/images/holiday.svg) |

## Features

- White background, Japanese month and weekday labels, black weekdays, blue Saturdays, red Sundays and Japanese holidays.
- First appearance initializes the date; subsequent updates require a press. Each key stores its own date in Stream Deck settings.
- Uses the computer's local calendar date. No timers or external runtime dependencies.
- Downloads the [official Japanese Cabinet Office holiday CSV](https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv) on first placement or a press when the cache is missing, older than 30 days, or lacks the target year. No background polling. Network failures use the last cache or bundled 2026–2027 dates; outside their coverage only weekends are guaranteed. Cache: `~/Library/Application Support/StreamDeckFlipCalendar/holidays.json`.
- Restarts restore the saved date and holiday color without fetching or advancing the date.

## Installation

Requires macOS 13+ and Stream Deck 7.1+. Download the installer from Releases (once published), open it, then drag Daily Calendar from Flip Calendar onto a key. For development, use the official Elgato CLI to link the plugin directory. Run `node --test tests/*.test.js` with Node.js 24 to test. See [release process](docs/release.md).

MIT License.
