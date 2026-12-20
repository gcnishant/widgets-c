# 069 No-Spend Days

Tap on a day you spend nothing, and see your streak and the month as a stamp card.

- **Small:** your streak and a No spend button.
- **Medium:** adds this month as a card of stamps.
- **Large:** a bigger card with the day numbers, and your best streak.
- **Extra large and iPad:** adds the last six months as bars.
- **Lock Screen:** your streak and this month's count.
- **Control:** mark today from Control Center, the Lock Screen or the Action button.

A day you haven't marked yet doesn't end the streak until it has passed. Tap again to take today back. The widget keeps only the dates you marked in widget state, and no amounts.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the No-Spend Days code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. What you tick stays in widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
