# 091 Hijri Date

Today's date in the Islamic (Hijri) calendar, on a cream calendar leaf.

- **Small:** the day and month on the leaf, the year and today's date.
- **Medium:** adds the date in words and the next occasion, like Ramadan or Eid.
- **Large:** adds the days of this month as dots and the occasions coming up.
- **Extra large:** adds the twelve months of the year with the day each one starts.
- **iPad:** the date and the month's days beside the occasions coming up.
- **Lock Screen:** the Hijri date and the next occasion.

The widget uses the tabular (arithmetic) Islamic calendar, which follows a fixed 30-year cycle. Dates set by local moon sighting, or by a country's own calendar, can differ by a day or two, and the widget says so. It turns the day at midnight, though the Islamic day begins at sunset.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Hijri Date code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code saves no widget state and makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone with the tabular Islamic calendar. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
