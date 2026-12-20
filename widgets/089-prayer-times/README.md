# 089 Prayer Times

The five daily prayers for one set city, worked out on the phone, with the next one and a countdown.

- **Small:** the next prayer, its time and how long until it, with the city's short name.
- **Medium:** adds the day's prayers and sunrise, the next one in gold.
- **Large:** adds a line of the day with a mark for each prayer.
- **Extra large:** adds Fajr, Maghrib and Isha for the next five days.
- **iPad:** the next prayer and the day's line beside the day's prayers.
- **Lock Screen:** the next prayer and its time.

Method: the Islamic Society of North America (ISNA). Fajr and Isha are when the sun is 15 degrees below the horizon, Asr is the standard (Shafi'i, Maliki and Hanbali) shadow length, and Maghrib is sunset. Prayer times are rounded up to the minute and sunrise down. For the Hanafi Asr, set `ASR_SHADOW` to 2. After Isha the widget shows tomorrow's prayers.

The city is New York (NYC in small sizes). To use another city, change `CITY` at the top of `widget.js`: its name, a short name, its latitude and longitude, and its time zone. Times are shown in the city's own time. Your mosque may add a few minutes of caution or use another method, so go by its timetable where they differ.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Prayer Times code below. Keep the code as it is. For a city other than New York, set CITY to ______ (name, short name, latitude, longitude and time zone).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget asks for no location. The city is a fixed setting in the code, and the times are calculated by the widget. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Worked out on the phone with the ISNA method, checked against a published timetable. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
