# 006 Last Time

Shows how many days ago you last did a few recurring things, with a tap to reset each one. An item turns amber once it's overdue.

- **Small:** one item at a time, with its day count and a Did it button.
- **Medium:** the items as rings that fill over their cycle, four at a time. Tap a ring to reset it.
- **Large:** a verdict on what's overdue, then each item with its day count, a bar and a Did it button.
- **Extra large and iPad:** adds the date each item is next due.
- **Lock Screen:** what's next or overdue, with how many days late an overdue item is.

Right after you tap Did it, the same button turns into Undo for the rest of that day, in case you tapped by mistake.

The items and how often they're due:

- **Haircut:** every 5 weeks.
- **Water filter:** every 2 months.
- **Bedsheets:** every 2 weeks.
- **Car oil change:** every 6 months.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Last Time code below. Keep the code as it is.

To track your own things, add: "Change the items to ______, each with how often it's due." Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The dates you tap are kept in widget state. The checked-in widget code makes no web requests, and the widget starts with no dates filled in.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code. The items and their intervals are in `ITEMS` at the top.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
