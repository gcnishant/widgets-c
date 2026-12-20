# 093 Color of the Day

One color a day, with its name, hex code and RGB values, and a small palette worked out from it.

- **Small:** the whole widget in today's color, with its name and hex code, and a strip of its palette along the bottom.
- **Medium:** the color with its name, hex and RGB, Previous day, Next day and Today buttons to see other days' colors, and the palette strip.
- **Large:** the color with its name, hex and RGB and the same buttons, plus the palette as five bars, each with its hex: the complement, two neighbors 30 degrees either side on the color wheel, a lighter tint and a darker shade.
- **Extra large and iPad:** everything in large, plus the colors of the last 7 days as tiles you can tap to see that day. On iPad the color and the week sit on the left and the palette on the right.

The widget picks from a built-in list of 140 colors by the day of the year, starting again after the 140th, and changes at midnight on your phone. The color names are plain descriptions written for this widget, and the words are always in white or a very dark tint of the color, whichever reads more clearly (at least 4.5 to 1 contrast). The palette is worked out on the phone: the complement and neighbors turn the hue and keep the saturation and lightness, the tint mixes in 35% white and the shade 35% black.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Color of the Day code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It keeps only which day each size is showing, and that goes back to today at midnight.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
