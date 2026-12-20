# 008 Tiny Pet

Byte, a small blob with an antenna light, lives on your Home Screen. Feed it and play with it by tapping, and it gets grumpy if you forget.

- **Small:** Byte's face, what it says, its age in days, and Feed and Play buttons.
- **Medium:** adds food and fun meters and a Start over button.
- **Large:** adds a diary of recent meals and plays.
- **Extra large and iPad:** adds this week's meals and plays, day by day.
- **Control:** a Feed Byte button for Control Center, the Lock Screen or the Action button.

Food and fun run down over time. Byte's face, color and antenna light change with its mood: happy, okay, hungry, bored, grumpy or asleep at night. If a whole day passes with no food and no fun, Byte runs off and leaves an egg, so you can start again.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Tiny Pet code below. Keep the code as it is.

To rename the pet, add: "Call the pet ______." Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Byte's meals, plays and diary are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code. The pet's name is in `NAME`.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
