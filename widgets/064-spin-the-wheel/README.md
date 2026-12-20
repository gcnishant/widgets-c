# 064 Spin the Wheel

Tap Spin and the wheel picks one of your options, like where to eat.

- **Small:** the pick, a small wheel and Spin.
- **Medium:** a bigger wheel with the pick and how many spins so far.
- **Large:** adds how often each option has come up in the last 50 spins.
- **Extra large and iPad:** adds your last five picks.
- **Control:** spin from Control Center, the Lock Screen or the Action button.

A new spin always lands on a different option than the last one. The options ship as placeholders (Pizza, Tacos, Sushi, Curry, Salad, Noodles): put your own in `OPTIONS` at the top of the code, 2 to 8 of them, and the question in `TITLE`.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Spin the Wheel code below. Keep the code as it is. The options are: ______ (2 to 8 short ones), and the question is: ______.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
