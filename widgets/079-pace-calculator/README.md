# 079 Pace Calculator

Tap a distance and a time to see your running pace.

- **Small:** the pace for the chosen distance and buttons to take a minute off the finish time or add one.
- **Medium:** buttons for 1 mile, 5K, 10K, half marathon and marathon, the pace with the speed, and the finish time with minus and plus.
- **Large:** adds steps of 10 seconds and the finish times for the other distances at the same pace.
- **Extra large and iPad:** adds the pace in the other unit and the split times along the way.

The pace is per km or per mile, as your iPhone's measurement system is set in Settings. Each distance keeps its own finish time, which can't go below 30% of its starting time, faster than any world record.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Pace Calculator code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the distance you chose and a finish time for each distance.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
