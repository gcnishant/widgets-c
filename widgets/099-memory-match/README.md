# 099 Memory Match

A board of face-down tiles where you flip two at a time to find the matching pairs.

- **Small:** 6 tiles (3 pairs), your moves and pairs found, and a New game button once a game is under way. A win shows your best and a big New game button.
- **Medium:** 12 tiles (6 pairs), with pairs found, a progress bar, your moves, your best and New game beside them.
- **Large:** 16 tiles (8 pairs) under a line with pairs found, moves, your best and New game.
- **Extra large and iPad:** 24 tiles (12 pairs), plus your fewest moves for every board size. On iPad the board sits on the left and the count, bests and New game on the right.

Tap a tile to turn it over, then tap another. A matching pair stays face up. If they don't match, both stay visible so you can remember them, and your next tap turns them back and flips the new tile. Each size has its own game, and New game shuffles a fresh board.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Memory Match code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It keeps the current board for each size and your fewest moves for each board size in widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
