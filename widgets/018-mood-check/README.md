# 018 Mood Check

Tap one of five faces once a day and see your week. Tap the same face again to clear it, or another to change it.

- **Small:** the five faces to tap and today's mood in a word.
- **Medium:** adds the last 7 days as dots.
- **Large:** larger faces and the week as small faces.
- **Extra large and iPad:** adds how many days of each mood in the last 4 weeks.
- **Lock Screen:** today's face, or the days logged this week.

The faces go from Rough to Great. The widget only keeps a log and gives no advice.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Mood Check code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your moods are kept in the widget on your phone, and nothing is sent anywhere. They are hidden on a locked iPhone if you turn off Lock Screen Widgets in Settings.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
