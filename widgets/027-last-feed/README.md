# 027 Last Feed

For a baby's feeds: one tap logs a feed now, as left, right or bottle, and the widget shows how long it's been since the last one, live, with the feeds of today.

- **Small:** the live time since the last feed, a Feed button and Undo.
- **Medium:** adds Left, Right and Bottle buttons and today's count.
- **Large:** adds today's counts by kind and a list of today's feeds.
- **Extra large and iPad:** adds today and yesterday as a 24-hour line.
- **Lock Screen:** the live time since the last feed.
- **Control:** a Log a feed button for Control Center, the Lock Screen or the Action button.

Undo removes the most recent feed. The widget keeps about the last 2 days of feeds.

This widget only keeps a log. It gives no advice on how often to feed, and it can't remind you or send a notification. For an alert, use the Clock or Reminders app.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Last Feed code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

No name appears anywhere. The log is kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
