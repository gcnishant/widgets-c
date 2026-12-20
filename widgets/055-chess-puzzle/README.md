# 055 Chess Puzzle

A chess position a day: white to move and mate in 1 or 2. Reveal shows the answer, and it covers itself again at midnight.

- **Small:** mate in 1 or 2, with Reveal. The board needs more room, so it starts in medium.
- **Medium:** the board beside the puzzle and Reveal.
- **Large:** a larger board and yesterday's answer.
- **Extra large and iPad:** adds the letters and numbers of the squares.

The answer is in standard chess notation, for example `1. Rxd2 Kh8 2. Rd8#`. For a mate in 2 it shows the key move and one main line.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Chess Puzzle code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The 110 positions are built into the widget.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
