# 020 Focus Sessions

Start a 25-minute focus block with one tap, watch a live countdown and a ring that closes, and count today's finished sessions.

- **Small:** the countdown, today's sessions and a Start or Stop button.
- **Medium:** adds a ring for the block and today's sessions as dots.
- **Large:** adds the minutes focused today.
- **Extra large and iPad:** adds the last 7 days as bars.
- **Lock Screen:** the live countdown, or today's sessions.
- **Control:** a Start or stop button for Control Center, the Lock Screen or the Action button.

A block you stop early doesn't count. The widget can't ring or notify you when a block ends. For an alert, use the Clock app. The block length is set in `MINUTES` at the top of `widget.js`.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Focus Sessions code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your sessions are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
