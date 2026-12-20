# 094 Seasonal Produce

The fruit and vegetables in season this month in the US Northeast, with what is new, what is ending and what comes from storage.

- **Small:** the month and one crop at a time, with whether it is new, in its last month or from storage. Page arrows go through the list, and Next moves to next month.
- **Medium:** US Northeast, the month name and how many crops are in season, beside two crops at a time with their status. Buttons go to the previous or next month, or back to this month.
- **Large:** the month and how many crops are in season, then a list with a fruit or vegetable mark on each row and a tag for New, Last month or From storage. Previous, Next and This month buttons sit at the top.
- **Extra large and iPad:** everything in large, plus a bar for each month of the year showing how many crops are in season, with the month you are viewing picked out.

The month table is built into the widget, so it works offline. It keeps only crops that public harvest guides for the region broadly agree on (Penn State Extension, the Maine Federation of Farmers' Markets, GrowNYC and SEMAP in Massachusetts). Winter and spring months mark crops as "From storage" where those guides say they are sold from cold storage. Harvest dates shift a little from year to year and from south to north across the region.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Seasonal Produce code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It only remembers which month you are looking at in each widget size, and goes back to the current month when a new month starts.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
