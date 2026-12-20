# 016 Habit Week

A 7-day punch card for up to three habits. Tap a circle to mark a day done, and tap it again to clear it.

- **Small:** one habit at a time with its week as dots and a Done button. Turn the pages for the others.
- **Medium:** today's three habits as large punches, with days done this week.
- **Large:** the whole punch card, 3 habits by the last 7 days, and how many marks this week.
- **Extra large and iPad:** adds the last 4 weeks for each habit, with its streak.
- **Lock Screen:** how many habits are done today.

You can mark any of the last 7 days, so a forgotten day can still be filled in. The habits are set in `HABITS` at the top of `widget.js` (Read, Walk and Stretch to start).

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Habit Week code below. Keep the code as it is, but set HABITS to ______ (up to three).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your marks are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
