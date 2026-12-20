# 070 Morse Practice

One Morse character a day, A to Z then 0 to 9, with its dots and dashes drawn as a paper tape.

- **Small:** the letter and its tape, with buttons to hide the code and show another.
- **Medium:** adds the code in words, like dot dash.
- **Large:** adds the letters from earlier days.
- **Extra large and iPad:** adds a chart of all 36 characters.
- **Lock Screen:** the letter and its code.

The code is International Morse code (ITU-R M.1677), where a dash is three dots long. Hide the code, say it to yourself, then show it to check.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Morse Practice code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
