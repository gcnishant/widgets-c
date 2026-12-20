# 054 Binary Clock

The time as green lamps: one column for each digit of the hours and minutes. From the top the lamps are worth 8, 4, 2 and 1, so add the lit ones in a column to read its digit. A good partner for 007 Bit Flip.

- **Small:** the lamps, with a button to show the time in numbers.
- **Medium:** adds the time in numbers, hidden until you tap Show.
- **Large:** larger lamps and the key to reading them.
- **Extra large and iPad:** adds the same time in plain binary.

It follows your iPhone's 12 or 24 hour setting. The widget draws each minute ahead of time, so it stays right with Claude closed.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Binary Clock code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The time comes from the phone's own clock.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
