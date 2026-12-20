# 002 Umbrella Today

Gives a plain yes or no on whether you need an umbrella today in your city, with the hour rain or snow starts. If it's dry, it says "No umbrella today" and leaves it at that.

- **Small:** Yes or No, with the hour rain or snow starts and the city's short name.
- **Medium:** the answer, the hours it's wet, and an hour-by-hour strip of the chance of rain.
- **Large:** adds the city, the highest chance of rain, the expected amount and how many hours are wet.
- **Extra large and iPad:** adds the next few days, wet or dry.
- **Lock Screen:** the hour rain starts, or "Dry". The wide one also names the city.

An hour counts as wet when the chance of rain is 50% or more, or at least 0.5 mm is expected. Snow counts when reported by the amount or the snow weather code. After 8 PM it looks ahead to tomorrow, from 6 AM onward. Hours show on your phone's own clock, including daylight-saving changes. The forecast needs complete valid hourly data for the displayed window; incomplete forecasts show as unavailable rather than dry. The last downloaded forecast for the configured coordinates is used for up to six hours if a reload fails, then marked outdated. Changing the coordinates requires a successful refresh before a new verdict appears. The API's precipitation values cover the hour ending at their timestamp.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Umbrella Today code below. It tells me whether I need an umbrella today. Set CITY to ______ (the city's name, a short name, latitude and longitude) in place of New York. Keep the linked source attribution and license credits in every supported layout.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Set your city

The widget never asks for your phone's location. It shows one fixed city, set at the top of `widget.js`:

```js
const CITY = { name: "New York", short: "NYC", lat: 40.71, lon: -74.01 };
```

Change the name and the coordinates to your own city. Two decimals are plenty (about 1 km). `short` is optional: a few letters that the smallest sizes show when the full name is too long. Leave it out and the full name is used. Only these coordinates are sent to the weather service.

## Permissions

- **Websites:** fetches the forecast from api.open-meteo.com; tapping the attribution opens the license page at open-meteo.com. No background request is made to the attribution page.
- **Location:** not used. The city is fixed in the code.
- **Accounts or keys:** none.

## Data source

Hourly forecast from [Open-Meteo](https://open-meteo.com/) (chance of rain, amount, snowfall and weather code), read about once an hour and when you tap refresh. It needs no key and is free for non-commercial use. The data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and the widget summarizes the precipitation forecasts. All layouts include linked Open-Meteo attribution; Home Screen credits also display the license name. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code. Set `CITY` to your city.
- `widget.json`: the widget's name, look and refresh settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes from before the linked-credit layout update. See the [screenshot credits](screenshots/README.md).
