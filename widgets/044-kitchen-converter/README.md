# 044 Kitchen Converter

Cups to grams and ounces for 11 common ingredients, from a table built into the widget.

- **Small:** the grams for the amount and ingredient, with More and Next.
- **Medium:** adds ounces and tablespoons on a recipe card, and minus and plus a quarter cup.
- **Large:** adds a list of every ingredient at the same amount. Tap one to pick it.
- **Extra large and iPad:** adds the chosen ingredient at a quarter, half, one and two cups.

Amounts go from a quarter cup to 4 cups in quarter steps (a US cup, about 237 ml). Grams per cup are typical kitchen values, and a real cup can weigh a little more or less depending on how it's filled. To add or change an ingredient, edit `ING` at the top of `widget.js`.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Kitchen Converter code below. Keep the code as it is.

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
