# 022 Fast Timer

Tap Start fast and it counts the time you've fasted, live, with the time left to a 16-hour goal and a ring that fills. Tap End fast to stop, and it keeps your last 7 fasts.

- **Small:** fasting or not, the live time and the time left, a Start or End button and Undo.
- **Medium:** adds the ring toward 16 hours.
- **Large:** adds a list of your last fasts with their lengths.
- **Extra large and iPad:** adds the clock times at 4, 8, 12 and 16 hours and bars for the last 7 fasts.
- **Lock Screen:** a ring of whole hours, or the live time.
- **Control:** a Start fast or End fast button for Control Center, the Lock Screen or the Action button.

Undo reverses the last Start or End for up to an hour. Ending early just records the length: there are no streaks and no red marks. The 16-hour goal is a constant at the top of the code.

This widget only times. It gives no diet, health or calorie advice, and it can't ring or notify you. For an alert, use the Clock or Reminders app.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Fast Timer code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your fasts are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
