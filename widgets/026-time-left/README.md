# 026 Time Left

How much of today, this week, this month and this year has passed, each with a bar, a percentage and the time left.

- **Small:** this year's percent and the days left.
- **Medium:** the year, plus today, this week and this month.
- **Large:** all four as rows, with the day of the year.
- **Extra large and iPad:** adds the whole year as a grid of days.
- **Lock Screen:** the year's percent and the days left.

The week starts on your region's first day of the week, or Monday. It moves on by itself about every 15 minutes.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Time Left code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

It reads only the clock on your phone. The checked-in widget code saves no widget state and makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
