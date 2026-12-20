# 021 Daily Affirmation

One short, kind line a day, picked from a built-in list, so your Home Screen says something warm when you pick up your phone. It changes at midnight.

- **Small:** today's line and an Another button.
- **Medium:** the date, today's line in large type, and Another.
- **Large:** adds the lines of the last two days.
- **Extra large and iPad:** today's line at full size, with the last few days beside it.
- **Lock Screen:** today's line.

If today's line doesn't fit, Another shows the next one. It goes back to the day's pick at midnight.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Daily Affirmation code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The 64 lines are original, written for this repo and shared under its MIT license. None mentions religion, food, weight, money or illness. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
