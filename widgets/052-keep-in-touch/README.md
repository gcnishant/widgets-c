# 052 Keep in Touch

Days since you last talked to the people you pick, from names and dates you give Claude, with the person who's waited longest first.

- **Small:** the days since and the name, with a Talked button. Turn the pages for the others.
- **Medium:** two people a page, each with a card of the days since and a tick for Talked.
- **Large:** the person who's waited longest on top, then the list.
- **Extra large and iPad:** adds how many people are due now, this week and later.
- **Lock Screen:** how many people are due, with no names.

Each person can have their own "every N days" (14 if you don't say). Once that many days pass, their card turns deep blue. Talked sets today on the widget only, and Undo takes back the last one.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Keep in Touch code below. Keep the code as it is. The people are: ______ (name, when we last talked, and how often I'd like to).

Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Names and dates come from the data feed. The checked-in widget code makes no web requests. The checked-in Lock Screen callbacks show counts or status rather than names or personal dates. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
