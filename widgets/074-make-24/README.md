# 074 Make 24

Four numbers a day to combine into 24 with + − × ÷.

- **Small:** the four numbers as cards, one operator key that turns through + − × ÷, Undo and start again.
- **Medium:** the cards in a row, the four operator keys, Undo and start again, and a line that says what you are doing.
- **Large:** larger cards, your steps so far, and a hidden way to 24 you can show.
- **Extra large and iPad:** the cards as a 2-by-2 table, your steps and the hidden answer, with how to play on the iPad.

Pick a number, an operator, then a second number: the two become one, in the second number's place. Keep going until one number is left. The math uses exact fractions, so 8 ÷ 3 × 9 is exactly 24.

Each day's numbers are made on the phone from the date. A solver tries every order and operator before they are shown, so every day has at least one way to 24. When you make it, New numbers deals another set for the same day.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Make 24 code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps today's numbers and your last few steps.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
