# 011 Water Count

Tap once for each glass of water and see today against a goal of 8 on a shelf of glasses. It starts fresh at midnight.

- **Small:** glasses so far, the shelf of 8 glasses, a plus button and a minus to fix a mistake.
- **Medium:** adds how many are left to go.
- **Large:** adds the last 7 days as bars.
- **Extra large and iPad:** adds the last 4 weeks as dots and your full days.
- **Lock Screen:** a ring of glasses, or today's count in words.
- **Control:** an Add a glass button for Control Center, the Lock Screen or the Action button.

The goal is 8 glasses. To change it, set `GOAL` at the top of `widget.js`.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Water Count code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your count is kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
