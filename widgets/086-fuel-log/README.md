# 086 Fuel Log

Miles per gallon from the fill-ups you tell Claude, on a white pump-sign block.

- **Small:** the last fill-up's miles per gallon and your average.
- **Medium:** adds how many miles have been measured and a bar for each recent fill-up.
- **Large:** adds the list of fill-ups with date, fuel, cost and miles per gallon.
- **Extra large and iPad:** adds the bars for up to 10 fill-ups.
- **Lock Screen:** the last fill-up's miles per gallon and your average.

Each fill-up needs its date, the odometer and how much fuel went in, and can have its cost. Fill the tank to full each time: a fill-up's miles per gallon is the miles since the one before, divided by the fuel it took, so the first fill-up only starts the count. Two fill-ups at the same odometer count as one, and a figure over 150 mpg is left out as a typo. Set `"units": "metric"` in `data.json` for km, liters and L/100 km. Costs show in your phone's region's currency, or set `"currency"` to a code such as `"EUR"`.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Fuel Log code below. Keep the code as it is. My fill-ups are: ______ (date, odometer, gallons, and the cost if you like).

Claude keeps it in the widget's `data.json`, which ships empty here. To change it later, tell Claude in the same chat.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your fill-up details come from the data feed. The checked-in widget code makes no web requests. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

What you tell Claude, kept in `data.json`. No outside source.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
