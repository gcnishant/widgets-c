# 050 Dice Roller

One to three dice, rolled with a tap, with the total.

- **Small:** the dice, the total and a Roll button.
- **Medium:** adds buttons for fewer or more dice.
- **Large:** adds the chance of each total for this many dice, with the one you rolled marked.
- **Extra large and iPad:** adds your last rolls.

Each roll is random on the phone. The chances are worked out exactly, not from your rolls.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Dice Roller code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps your last 12 totals.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
