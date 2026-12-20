# 084 Sticky Note

One short note that you set by telling Claude, on a yellow sticky note.

- **Small:** the note, and the day it was set.
- **Medium, large and extra large:** the note in larger type, the day it was set and a refresh button.
- **iPad:** adds how long the note is, out of 100 characters.
- **Lock Screen:** a short note in full; a longer one shows only that a note is set.

The note can be up to 100 characters. Its type steps down as it gets longer, so it always fits.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Sticky Note code below. Keep the code as it is. My note is: ______

Claude keeps it in the widget's `data.json`, which ships empty here. To change it later, tell Claude in the same chat.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your note comes from the data feed. The checked-in widget code makes no web requests. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

What you tell Claude, kept in `data.json`. No outside source.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
