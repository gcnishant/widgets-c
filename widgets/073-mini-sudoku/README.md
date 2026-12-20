# 073 Mini Sudoku

A fresh 6-by-6 sudoku each day. Fill each row, column and 2-by-3 box with 1 to 6.

- **Small:** the board as a grid of marks with a ring on the chosen cell, the number in that cell, and buttons to move to the next empty cell, step its number up and start again.
- **Medium:** the board with its numbers, arrow keys to move the ring, keys for 1 to 6 and erase, and start again.
- **Large:** a board you tap cell by cell, keys for 1 to 6 and erase, how many cells are left, and start again.
- **Extra large and iPad:** a larger board, with how to play.

Each day's puzzle is made on the phone from the date, so it is the same all day and new at midnight. Before it is shown, a solver checks that it has exactly one answer. A number that clashes with another in its row, column or box gets a circle. When the board is solved, New puzzle makes another one for the same day.

The small and medium sizes are too small to tap single cells, so they use a ring that you move with buttons.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Mini Sudoku code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps today's puzzle number and the numbers you typed.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
