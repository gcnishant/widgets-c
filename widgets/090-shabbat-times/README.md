# 090 Shabbat Times

Candle lighting and Havdalah for one set city, worked out on the phone, with two candles that are lit during Shabbat.

- **Small:** this week's candle lighting time, or Havdalah during Shabbat, with the city's short name.
- **Medium:** adds Havdalah beside candle lighting.
- **Large:** adds the coming weeks' times.
- **Extra large and iPad:** adds how candle lighting moves over the next 8 Fridays.
- **Lock Screen:** candle lighting and Havdalah.

Candle lighting is 18 minutes before sunset on Friday. Havdalah is nightfall on Saturday, when the sun is 8.5 degrees below the horizon (three small stars). Holidays (yom tov) have their own times, which this widget doesn't show. Some communities light earlier or end Shabbat later, so go by your community's calendar where they differ.

The city is New York (NYC in small sizes). To use another city, change `CITY` at the top of `widget.js`. Some cities have their own custom for candle lighting (Jerusalem lights 40 minutes before sunset): change `CANDLE_MINUTES` for that.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Shabbat Times code below. Keep the code as it is. For a city other than New York, set CITY to ______ (name, short name, latitude, longitude and time zone).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget asks for no location. The city is a fixed setting in the code, and the times are calculated by the widget. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone, checked against a published calendar. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
