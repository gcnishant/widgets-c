# 101 Knot of the Day

A useful knot each day, with what it is for and how to tie it, one step at a time.

- **Small:** the knot's name and what it is for, a Next button and a button to jump back to today's knot.
- **Medium:** the name, the current tying step, a rope with a numbered mark for each step, Back and Next step buttons, and Previous, Today and Next knot buttons.
- **Large:** the name and what it is for, the rope with its step marks, the current step in large type, a note on where the knot can slip or jam, and the step and knot buttons.
- **Extra large and iPad:** every step listed at once with the current one marked, the knots coming up on the next days, the note on where it can slip or jam, and the step and knot buttons.

The widget picks one knot a day from a built-in list of 21 well-known knots, from the square knot and bowline to the trucker's hitch, prusik and cleat hitch, and goes through all of them before any repeats. The steps were checked against public knot references and written in plain words, and each knot carries a short note on its weak points, such as the square knot never being used to join two ropes and the sheepshank falling apart when slack.

This is not climbing, rescue or other life-safety instruction. Learn knots you will trust with weight from a qualified instructor.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Knot of the Day code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It only remembers which knot and step you are on today, and goes back to today's knot at midnight.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
