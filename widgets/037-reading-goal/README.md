# 037 Reading Goal

Pages read toward this month's book, with buttons to add pages as you go and the pace you need to finish by the end of the month.

- **Small:** pages read, pages to go, +10 and Undo.
- **Medium:** pages read of the total, pages left, +10 pages, +1 page and Undo.
- **Large:** adds the pages a day you need to finish by the month's end, and a chart of pages per day this month.
- **Extra large and iPad:** adds the finish date at 10, 20 and 30 pages a day.
- **Lock Screen:** pages read of the total.

It ships with a placeholder book, "This month's book", of 300 pages. When you reach the end, +10 turns into New book, which starts the count again. Undo takes back the last add, and an accidental New book too. The Control Center button adds 10 pages.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Reading Goal code below. Keep the code as it is.

To set your book, add: "My book is ______, ______ pages." Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The pages you log are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code. The book and its pages are in `BOOK` and `PAGES` at the top.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
