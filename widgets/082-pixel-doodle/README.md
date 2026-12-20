# 082 Pixel Doodle

An 8-by-8 grid you tap to draw on.

- **Small:** the drawing with a ring on one peg, and buttons to move to the next peg, paint it and clear.
- **Medium:** the drawing, the four colors, arrow keys to move the ring, Paint, Undo and Clear.
- **Large:** a board you tap peg by peg, the four colors, how many pegs are lit, Undo and Clear.
- **Extra large and iPad:** a larger board, with how many pegs are lit in each color.

Tapping a peg in the chosen color takes it off again. The small and medium sizes are too small to tap single pegs, so they use a ring that you move with buttons. The small size has no room for Undo, so a Clear there can be undone from a larger size.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Pixel Doodle code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the drawing, the last 12 steps for undo and how many taps you made on each of the last 30 days.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
