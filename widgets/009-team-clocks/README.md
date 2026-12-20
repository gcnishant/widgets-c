# 009 Team Clocks

The time in a few cities, who is at work or awake right now, and the next window when the most people overlap in working hours, shown in your own time.

- **Small:** the time in each city, dots for who is at work, and when the next overlap starts.
- **Medium:** adds how long the overlap lasts.
- **Large:** adds each city's state (at work, awake, asleep or weekend) and day ribbons for the next 24 hours.
- **Extra large and iPad:** adds each city's 9 to 6 converted to your time.
- **Lock Screen:** the next overlap.

The example cities are San Francisco, New York, London and Bengaluru. Working hours are 9 AM to 6 PM on weekdays and awake hours are 7 AM to 11 PM, in each city's own time. When no hour has everyone at work, the widget shows the next window with the most cities at work and says who is off.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Team Clocks code below. Use these cities: ______.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. Times come from the phone's own time zone data.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget makes no web requests and stores nothing about you.

## Files

- `widget.js`: the widget's code. The cities are in `CITIES` at the top, and the hours in `WORK` and `AWAKE`.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
