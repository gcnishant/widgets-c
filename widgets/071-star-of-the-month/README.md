# 071 Star of the Month

A constellation that's easy to spot in the evening this month, how to find it, its brightest star, and where it stands at 9 PM tonight.

- **Small:** the constellation, its figure of stars and where to look.
- **Medium:** a bigger figure with where to look at 9 PM.
- **Large:** adds how to find it, its height tonight as an arc, and its brightest star (Cassiopeia in November has none listed, as its brightest star changes).
- **Extra large and iPad:** adds the constellation for every month of the year.
- **Lock Screen:** this month's constellation and where to look.

It is worked out for New York by default, set in `CITY` at the top of the code, so it never reads your location. Change `CITY` to your own city in the northern half of the world. The figure is drawn from the main stars' positions as you see them facing it, with east on the left.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Star of the Month code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
