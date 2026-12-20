# 053 Tally Counter

Tap to count anything: laps, cups, people at the door. The count sits in four digit wheels, like a hand clicker.

- **Small:** the count and a big Add button, with Undo.
- **Medium:** adds a big round button to count, with Reset.
- **Large:** adds your taps on each day of the week.
- **Extra large and iPad:** adds today, the last 7 days and the busiest day, and the counts you saved with Reset.
- **Lock Screen:** the count.
- **Control:** an Add one button for Control Center, the Lock Screen or the Action button.

Undo takes back the last tap or the last Reset. Reset keeps the old total in a list of the last 12. The count goes up to 9,999.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Tally Counter code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the count, your taps per day for the last month and up to 12 saved totals.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
