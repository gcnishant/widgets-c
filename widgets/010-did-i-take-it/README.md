# 010 Did I Take It

One tap logs today's daily pill, so you can glance at your Home Screen instead of wondering. It shows "Taken" with the time, or "Not yet", and resets at midnight.

- **Small:** Taken or Not yet, and a Took it button.
- **Medium:** adds the last 7 days as a row of pill organizer lids.
- **Large:** adds how many of the last 7 days you logged.
- **Extra large and iPad:** adds the last 4 weeks as dots and your streak.
- **Lock Screen:** taken or not yet.
- **Control:** a Log daily pill button for Control Center, the Lock Screen or the Action button.

If you tap by mistake, Undo clears today's mark. You can only undo today.

This widget only keeps a log. It gives no dose, schedule or medical advice, and it can't remind you or send a notification. For an alert, use the Clock or Reminders app.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Did I Take It code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The wording stays general ("Daily pill") and names no medicine. Your log is kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
