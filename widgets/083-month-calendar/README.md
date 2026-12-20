# 083 Month Calendar

This month at a glance, with today marked on a deep red tear-off block.

- **Small:** today's date on the tear-off block and how many days are left in the month.
- **Medium:** the block beside this month's grid, with today in a red disc.
- **Large:** adds the weekday and date in words, and buttons to step to other months and back to today.
- **Extra large and iPad:** adds the year as twelve bars that fill as their days go by, with the day of the year.
- **Lock Screen:** the weekday and date, this week's dates, or the week and day of the year.

Weeks start on Sunday. For Monday, set `FIRST_WEEKDAY` to 1 at the top of `widget.js`. A month you stepped to goes back to this month the next day.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Month Calendar code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget remembers only the month you stepped to and makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone from the date. No outside source.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
