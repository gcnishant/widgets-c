# 059 Laundry Timer

A countdown for the wash and one for the dry. Tap a preset time to start one: 30, 45 or 60 minutes for the wash, 45, 60 or 75 for the dry. Stop ends one early. The ring of each machine door runs down with the time left.

- **Small:** the next step: start the wash, then the dry, or stop the one that runs.
- **Medium:** both timers with their presets.
- **Large:** adds the time each ends and how many loads you started today.
- **Extra large and iPad:** adds your recent loads and what each preset suits.
- **Lock Screen:** the time left on the one that runs.
- **Control:** a Wash or dry button for Control Center, the Lock Screen or the Action button.

The time left counts down live. The widget can't ring or notify you. For an alert, use the Clock or Reminders app.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Laundry Timer code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the two timers, your loads per day for two weeks and your last 8 loads.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
