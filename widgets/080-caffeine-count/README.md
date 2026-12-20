# 080 Caffeine Count

Tap for each coffee or tea today.

- **Small:** today's drinks, how many were coffee and tea, and buttons for a coffee, a tea and undo.
- **Medium:** adds a stamp for each drink.
- **Large:** adds the drinks on each of the last 7 days.
- **Extra large and iPad:** adds the last 4 weeks.
- **Lock Screen:** today's drinks.
- **Control:** Add a coffee, for Control Center, the Lock Screen or the Action button.

The count starts at 0 each midnight. It counts drinks only: it gives no amounts and no advice.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Caffeine Count code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the last 60 days of taps.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
