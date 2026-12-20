# 023 Word of the Day

A new word each day from a built-in list of 139, with its part of speech, a short plain definition and an example sentence. It changes at midnight.

- **Small:** the word, its part of speech and its definition.
- **Medium:** adds the example sentence.
- **Large:** adds yesterday's word.
- **Extra large and iPad:** adds the last 7 days as letter tiles and a few earlier words.
- **Lock Screen:** the word and its definition.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Word of the Day code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The definitions and example sentences are original, written for this repo in plain words and shared under its MIT license. They are not copied from any dictionary. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
