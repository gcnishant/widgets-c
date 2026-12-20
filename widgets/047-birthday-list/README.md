# 047 Birthday List

The next birthdays, soonest first, from names and dates you give Claude, each led by a tag with the days left.

- **Small:** the next birthday's name, the days left and the date. Turn the pages for the others.
- **Medium:** two birthdays a page, with a Reload button.
- **Large:** the next birthday on top, then the list.
- **Extra large and iPad:** adds how many birthdays fall in each of the next 12 months.
- **Lock Screen:** how many birthdays fall this week, with no names or dates.

A birthday on February 29 shows on February 28 in other years. A year of birth is never shown or used.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Birthday List code below. Keep the code as it is. Here are the birthdays, one per line as name, month and day:

Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "add Sam on March 3".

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
