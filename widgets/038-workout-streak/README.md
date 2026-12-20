# 038 Workout Streak

Tap on the days you train and see your streak. A streak still counts while today isn't logged yet, as long as yesterday is.

- **Small:** the streak and a Trained button.
- **Medium:** the streak, Trained today, the last 7 days and your best streak.
- **Large:** the last 7 days can be tapped to fix a missed log, with a grid of the last 30 weeks and the dates of your next streak marks.
- **Extra large and iPad:** the same, with more room.
- **Lock Screen:** the streak.

The Control Center button logs today. The widget makes no claims about health.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Workout Streak code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The days you log are kept in widget state: the last 400 days in full, and for older days only your streak and best so far. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
