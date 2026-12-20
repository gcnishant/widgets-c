# 015 Plant Care

Days since each plant was watered, turning amber when one is due. Each plant has a moisture stick that drains day by day.

- **Small:** one plant at a time with its stick, days since water and a Watered button. Turn the pages for the rest.
- **Medium:** the plants as a list with a Watered button on each.
- **Large:** more plants on a page, with how many need water.
- **Extra large and iPad:** adds the last 4 weeks of watering days for each plant.
- **Lock Screen:** how many plants need water.

A second tap on Watered the same day takes it back. The plants and how often each wants water are set in `PLANTS` at the top of `widget.js`. The ones there are examples: change them to your own.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Plant Care code below. Keep the code as it is, but set PLANTS to my plants: ______ (name and how many days between waterings).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your watering log is kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
