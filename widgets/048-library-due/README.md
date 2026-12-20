# 048 Library Due

Library books due back and the days left, from titles and dates you give Claude, with a Returned mark for each.

- **Small:** the next book's days left and title, with a Returned button. Turn the pages for the others.
- **Medium:** two books a page, each with its days left on a slip and a tick to mark it returned.
- **Large:** the next book on top, then the list.
- **Extra large and iPad:** adds the next 3 weeks as a shelf, with a book on each due day.
- **Lock Screen:** the next due date and how many books are out.

Late books come first. Returned is a mark on the widget only and tells the library nothing. Undo takes back the last mark.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Library Due code below. Keep the code as it is. My library books are: ______ (title and due date).

Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "I renewed Dune until May 2".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your book details come from the data feed. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
