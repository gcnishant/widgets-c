# 088 Together Since

Days together since the date you tell Claude, with the next anniversary.

- **Small:** the days together, and a bar that fills toward the next anniversary.
- **Medium:** adds a ring with a heart, the years, months and days, and which anniversary is next.
- **Large:** adds what's coming up: the next anniversaries and round numbers of days, like 1,500.
- **Extra large and iPad:** adds the months together as dots.
- **Lock Screen:** the days together and the next anniversary.

It starts empty and shows no names. A date of Feb 29 has its anniversary on Feb 28 in the years that have no Feb 29. A date in the future counts down to it.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Together Since code below. Keep the code as it is. The date is ______.

Claude keeps it in the widget's `data.json`, which ships empty here. To change it later, tell Claude in the same chat.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your date comes from the data feed. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

What you tell Claude, kept in `data.json`. No outside source.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
