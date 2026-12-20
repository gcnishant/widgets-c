# 013 Moon Phase

Tonight's moon, how much of it is lit, and when the next full moon comes, worked out on the phone.

- **Small:** the moon as it looks tonight, how much is lit, its phase and the days to the full moon.
- **Medium:** a larger moon with the full moon's date.
- **Large:** adds the next new moon, first quarter, full moon and last quarter with their dates.
- **Extra large and iPad:** adds the next 4 weeks as a calendar of small moons, full moon days in gold.
- **Lock Screen:** tonight's moon, or the days to the full moon.

"Tonight" means 9 PM today, so the picture changes once a day, at midnight. The moon is drawn as seen from the northern half of the Earth. Phase times are right to a few minutes.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Moon Phase code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests and does not request device location.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone from the moon phase formulas in Meeus, *Astronomical Algorithms* (right to a few minutes). Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
