# 005 Running Low

A grid of common kitchen staples. Tap one when it's running low and the widget keeps your buy list, so it's ready when you get to the shop.

- **Small and medium:** what's on the list over a page of staple tiles, with arrows to the other pages. Tap a tile to mark it low, and tap it again to clear it.
- **Large:** adds Clear all after a shop, and Undo if you cleared by mistake.
- **Extra large and iPad:** adds a shopping list with the day each item ran low and a Bought button for each.
- **Lock Screen:** how many things are on the list.

The staples are milk, eggs, bread, butter, rice, pasta, coffee, tea, oil, soy sauce, salt and sugar.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Running Low code below. Keep the code as it is.

To use your own staples, add: "Change the staples to ______." Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your list stays in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code. The staples are in `STAPLES` at the top.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
