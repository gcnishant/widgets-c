# 025 Cycle Day

Today's cycle day and about how many days until the next cycle starts, from start dates you tell Claude and an average length of 28 days unless you say otherwise.

- **Small:** the day number, the days to the next start, and a Log day 1 button.
- **Medium:** adds a ring of the cycle and the estimated next date.
- **Large:** adds the last starts and the next estimates.
- **Extra large and iPad:** adds a strip of this cycle's days with today marked.
- **Lock Screen:** the day number and the days to go, in neutral words.
- **Control:** a Log day 1 button for Control Center, the Lock Screen or the Action button.

Log day 1 records that a new cycle started today, and Undo clears it the same day. With 3 or more starts, the length is the average of your recent cycles. The next date is always an estimate.

This widget only counts days. It makes no fertility or pregnancy prediction and gives no medical advice.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Cycle Day code below. Keep the code as it is. My recent start dates are YYYY-MM-DD, YYYY-MM-DD and YYYY-MM-DD.

Fill in your own details in place of the capital letters. Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "update my widget with this".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The wording stays neutral ("Day 12", "Next in about 16 days"), and the colors are calm, so the widget doesn't say what it tracks. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data. Your dates are supplied through Claude and used from the data feed. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
