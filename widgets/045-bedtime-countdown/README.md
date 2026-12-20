# 045 Bedtime Countdown

A live countdown to a bedtime of 10:30 PM, with a gold moon that climbs its arc in the last 4 hours. Tap In bed to log the night.

- **Small:** the time left, the bedtime and an In bed button.
- **Medium:** adds the moon on its arc.
- **Large:** adds the last 7 nights, each marked on time or late.
- **Extra large and iPad:** adds the last 4 weeks and your average time in bed.
- **Lock Screen:** the time left to bedtime.
- **Control:** an In bed button for Control Center, the Lock Screen or the Action button.

After bedtime it says Past bedtime until 5 AM. Up to 15 minutes late still counts as on time. To change the bedtime, set `BED` at the top of `widget.js`. A bedtime after midnight, like 12:30 AM, belongs to the evening before it. The widget can't ring or notify you. For an alarm, use the Clock app.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Bedtime Countdown code below. Keep the code as it is. My bedtime is ______.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The times you tap In bed stay in the widget, for the last 60 nights.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
