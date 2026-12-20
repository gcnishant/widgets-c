# 003 Air Check

A calm green, amber or red signal for the air and the pollen in your city, in words first, with the numbers in larger sizes.

- **Small:** a signal lamp, the air's verdict ("Clean air"), the pollen level and the city.
- **Medium:** the air and the pollen side by side, each with a lamp and a short line, under the city's name.
- **Large:** adds the details: air index, fine and coarse dust, ozone, nitrogen dioxide, and pollen by kind where there's data.
- **Extra large and iPad:** adds the next 12 hours as bars and the worst hour of each of the next 3 days.
- **Lock Screen:** the air verdict and source credit. The rectangular one also names the city and shows pollen; the single-line version prioritizes the air verdict and attribution to fit.

Air bands use the US Air Quality Index: clean up to 50, fair from 51 to 100, poor above 100. The readings are model forecasts for an area about 11 to 45 km wide, not a sensor on your street. Pollen is only available in Europe during the pollen season. Elsewhere the widget says "No pollen data".

Current AQI, pollutant and pollen readings expire after one hour. During refresh gaps, the widget can show the valid hourly AQI forecast covering the present time, identified as a forecast; it does not reuse stale pollutant or pollen readings. The downloaded forecast is tied to the configured coordinates and expires after six hours; changing the coordinates requires a successful refresh. Incomplete forecasts are not shown as reassuring trends or daily worst-hour values. If a reading is unavailable, the widget uses a neutral signal rather than showing old conditions as current.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Air Check code below. It shows whether the air and pollen are fine in my city. Set CITY to ______ (the city's name, a short name, latitude and longitude) in place of New York. Keep the linked source attribution and license credits in every supported layout.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Set your city

The widget never asks for your phone's location. It shows one fixed city, set at the top of `widget.js`:

```js
const CITY = { name: "New York", short: "NYC", lat: 40.71, lon: -74.01 };
```

Change the name and the coordinates to your own city. Two decimals are plenty (about 1 km). `short` is optional: a few letters that the smallest sizes show when the full name is too long. Leave it out and the full name is used. Only these coordinates are sent to the air quality service.

## Permissions

- **Websites:** fetches air-quality data from air-quality-api.open-meteo.com; tapping the attribution opens the public API documentation at open-meteo.com. No background request is made to the attribution page.
- **Location:** not used. The city is fixed in the code.
- **Accounts or keys:** none.

## Data source

The [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api), built on forecasts from the [Copernicus Atmosphere Monitoring Service (CAMS)](https://atmosphere.copernicus.eu/), read every 30 minutes and when you tap refresh. It needs no key and is free for non-commercial use. The data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the widget summarizes the forecasts. All layouts include linked Open-Meteo and CAMS attribution; Home Screen credits also display the license name. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code. Set `CITY` to your city.
- `widget.json`: the widget's name, look and refresh settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes from before the linked-credit layout update. See the [screenshot credits](screenshots/README.md).
