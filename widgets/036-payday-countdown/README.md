# 036 Payday Countdown

How many days until your next payday, worked out from your pay schedule. It changes at midnight, and says Payday today on the day.

- **Small:** the days left and the date.
- **Medium:** adds the next 3 paydays.
- **Large:** adds the days of this pay period, with today marked.
- **Extra large and iPad:** adds the paydays of the next 12 months, with months that have an extra payday picked out.
- **Lock Screen:** the days left, with a ring or bar of the pay period.

It ships with an example schedule: every 2 weeks, on Fridays from January 2, 2026. It also handles paid every week, once a month on a set day, or twice a month on two set days. A payday that falls on a weekend moves to the Friday before, and a day past the end of a month moves to its last day. Bank holidays are not taken into account. It shows no amounts.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Payday Countdown code below. Keep the code as it is.

To use your schedule, add: "My payday is ______" (for example every 2 weeks from a date, or the 15th of each month). Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data. The schedule is configured in the widget code. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code. The schedule is in `PAYDAY` at the top.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
