# Stream Deck Flip Calendar

[日本語](README.ja.md)

A manual daily calendar for Elgato Stream Deck. Press the key to jump to today's date. Until then, the previous date stays visible, even after restarting Stream Deck.

| Weekday | Saturday | Sunday | Japanese holiday |
|---|---|---|---|
| ![](docs/images/weekday.svg) | ![](docs/images/saturday.svg) | ![](docs/images/sunday.svg) | ![](docs/images/holiday.svg) |

## Features

- White background, Japanese month and weekday labels, black weekdays, blue Saturdays, red Sundays and Japanese holidays.
- First appearance initializes the date; subsequent updates require a press. Each key stores its own date in Stream Deck settings.
- Uses the computer's local calendar date. No network, timers, or external runtime dependencies.
- Holiday rules cover 2000–2099, including substitute and citizens' holidays; equinoxes are approximate and future legal changes may require an update.

## Installation

Requires macOS 13+ and Stream Deck 7.1+. Download the installer from Releases (once published), open it, then drag Daily Calendar from Flip Calendar onto a key. For development, use the official Elgato CLI to link the plugin directory. Run `node --test tests/*.test.js` with Node.js 24 to test. See [release process](docs/release.md).

MIT License.
