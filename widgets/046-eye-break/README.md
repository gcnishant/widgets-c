# 046 Eye Break

The 20-20-20 habit for screen time: start a 20 minute timer, then look about 20 feet (6 m) away for 20 seconds and tap Done.

- **Small:** the live time to the next break, or Break time, with Start, Stop or Done.
- **Medium:** adds a sun dot that travels along a horizon line as the 20 minutes pass.
- **Large:** adds today's breaks as dots.
- **Extra large and iPad:** adds the last 7 days as bars.
- **Lock Screen:** the time to the next break, or how many breaks today.
- **Control:** a Start or stop button for Control Center, the Lock Screen or the Action button.

Done counts the break and starts the next 20 minutes. The widget can't ring or notify you, so look at it when you can. For an alert, use the Clock or Reminders app. If nobody taps Done for an hour after a break was due, the timer stops by itself.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Eye Break code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps a count of breaks for each of the last 60 days.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
