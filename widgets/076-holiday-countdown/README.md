# 076 Holiday Countdown

Days until the next US federal holiday.

- **Small:** a calendar page with the holiday's date, the days left and its name.
- **Medium:** a larger page with the weekday, the days left and the holiday after it.
- **Large:** the next holiday on top, then the ones after it with their dates and days left.
- **Extra large and iPad:** adds how many of this year's holidays have passed.
- **Lock Screen:** the next holiday and the days left.

The 11 federal holidays are worked out on the phone each year from the rules in 5 U.S.C. 6103: fixed dates like July 4 and rules like the fourth Thursday of November. A holiday on a Saturday is observed on the Friday before, and one on a Sunday on the Monday after, so New Year's Day 2028 is observed on Friday, December 31, 2027. The count is to the holiday's own date, and the widget says Today from the day off through the holiday itself. Inauguration Day, a holiday only around Washington, D.C., is left out.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Holiday Countdown code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests and saves no widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
