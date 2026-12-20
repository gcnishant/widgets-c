# 063 Tea Timer

A steep timer with one-tap presets for green, black and herbal tea, with the water temperature for each.

- **Small:** the time left and a mug that fills as it steeps, with Start and a button to switch tea.
- **Medium:** adds the water temperature beside a bigger mug.
- **Large:** adds a bar of the time and a tile for each tea.
- **Extra large and iPad:** the tea tiles show their temperatures too.
- **Lock Screen:** the tea and the time left, counting down.
- **Control:** start or stop the timer from Control Center, the Lock Screen or the Action button.

Green steeps 3 minutes at 175°F (80°C), black 4 minutes at 200°F (93°C) and herbal 5 minutes at 212°F (100°C). The temperature follows your iPhone's unit setting. Change the times in `TEAS` at the top of the code. The widget can't ring or notify you: it shows Ready for half an hour once the time is up, so use the Clock app if you want an alarm.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Tea Timer code below. Keep the code as it is.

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
