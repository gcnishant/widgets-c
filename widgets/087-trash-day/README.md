# 087 Trash Day

The next trash and recycling pickups, as a charcoal bin and a blue bin with their days.

- **Small:** the next pickup, the one after it, and a Put out button.
- **Medium:** both bins, each with its day and a Put out button.
- **Large:** adds the pickups that come after those.
- **Extra large and iPad:** adds this week and the next three, with pickup days marked.
- **Lock Screen:** the next pickups.

The schedule is set in `PICKUPS` at the top of `widget.js`. It starts as a placeholder: trash on Tuesdays and Fridays, recycling every other Wednesday from December 9, 2026. Change it to your own. Put out marks the bins as at the curb for that pickup, and a second tap takes it back. The widget doesn't know about holiday changes to the schedule.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Trash Day code below. Keep the code as it is. My pickups are: ______ (for example trash on Mondays, recycling every other Thursday starting Jan 7).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your schedule is set in the code, and the Put out marks are stored in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone from the schedule in the code. No outside source.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
