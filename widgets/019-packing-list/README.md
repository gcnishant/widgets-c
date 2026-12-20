# 019 Packing List

Tick things off before a trip, then start a new list. The count sits on a luggage tag.

- **Small:** the count, the next thing to pack, a Packed button and Undo.
- **Medium:** the list with a ring on each row to tick.
- **Large:** the count and what's left, over the list, with a button to start a new list.
- **Extra large and iPad:** the whole list at once beside the tag.
- **Lock Screen:** how many are packed and the next one.

A second tap on a row takes the tick back. Right after you start a new list, the same corner button brings the old ticks back. The list is set in `ITEMS` at the top of `widget.js`.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Packing List code below. Keep the code as it is, but set ITEMS to ______.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your ticks are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
