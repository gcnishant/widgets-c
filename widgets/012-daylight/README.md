# 012 Daylight

Sunrise, sunset and day length for one set city, worked out on the phone. It shows where the sun is now along its arc, and the city name in every size.

- **Small:** the city's short name, today's day length, the sun's arc and the next sunrise or sunset.
- **Medium:** adds the sunrise and sunset times.
- **Large:** adds how the day length changed since yesterday, and first light, sunrise, solar noon, sunset and last light.
- **Extra large and iPad:** adds the day length month by month through the year, with the longest and shortest days.
- **Lock Screen:** the next sunrise or sunset, or today's times.

The city is New York (NYC in small sizes). To use another city, change `CITY` at the top of `widget.js`: its name, a short name, its latitude and longitude, and its time zone. Times are shown in the city's own time. The math is right to about a minute.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Daylight code below. Keep the code as it is. For a city other than New York, set CITY to ______ (name, short name, latitude, longitude and time zone).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget asks for no location. The city is a fixed setting in the code, and the sun's times are worked out on the phone. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone with the sunrise equation (right to about a minute). Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
