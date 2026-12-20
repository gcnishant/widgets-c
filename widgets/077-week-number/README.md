# 077 Week Number

Today's week of the year and day of the year.

- **Small:** the week number, the day of the year and this week's 7 days as marks.
- **Medium:** adds this week's dates, Monday to Sunday, and a bar for how far through the year you are.
- **Large:** adds every week of the year as a grid, and the days left and quarter.
- **Extra large and iPad:** adds this month as a calendar with week numbers down the side.
- **Lock Screen:** the week number and day of the year.

Weeks follow ISO 8601, the standard used in most of Europe and in many offices: weeks start on Monday, and week 1 is the week with the year's first Thursday. So a few days around New Year can belong to the other year's week, and some years have 53 weeks.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Week Number code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests and saves no widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
