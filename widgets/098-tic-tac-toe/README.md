# 098 Tic-Tac-Toe

Classic noughts and crosses against the widget, with a running score.

- **Small:** the full board to play on and whose turn it is. When a game ends it shows the result and a New game button above the board, with the winning line lit up.
- **Medium:** the board on the left, with the status, the score (You, Draws, Widget), a level button and New game on the right.
- **Large:** the status with Easy and Hard buttons on top, a big board with the score beside it, and New game across the bottom.
- **Extra large and iPad:** everything from Large, plus a row of your last 12 games (your X for a win, the widget's O for a loss, a dash for a draw). On iPad the board sits on the left and the rest on the right.

You are X and go first: tap any empty tile and the widget answers right away as O. Easy sometimes misses a win or a block, while Hard plays perfectly and never loses. The winning line lights up, and New game clears the board but keeps the score.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Tic-Tac-Toe code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It keeps the current board, the level you picked, the score and your last 20 results in widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
