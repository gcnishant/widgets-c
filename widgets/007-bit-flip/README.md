# 007 Bit Flip

A binary puzzle on your Home Screen. Flip the switches so they add up to the target number, and the rounds get harder as you go.

- **Small:** the target and the switches, with Next once you've solved it.
- **Medium:** the level, the target and a wider switch bank.
- **Large, extra large and iPad:** adds your score and best, with Clear and New game buttons.

Each switch shows its place value (1, 2, 4, 8 and so on). Levels 1 and 2 use 3 switches, levels 3 and 4 use 4, levels 5 and 6 use 5, and levels 7 and 8 use 6. From level 9, flipping a switch also flips the ones beside it.

A solved round scores 10 points for each switch, plus 5 more for each switch if you solved it in the fewest flips. Next moves on to the next round, and New game starts over at level 1.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Bit Flip code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your game and score are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
