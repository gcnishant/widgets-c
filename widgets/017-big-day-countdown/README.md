# 017 Big Day Countdown

Days until a birthday, trip or deadline that you set in the chat, as a big number on a tear-off calendar block.

- **Small:** the next big day's name and days to go. Turn the pages for the others.
- **Medium:** adds the ones after it, with their dates.
- **Large:** the next one with its full date, and the rest as a list.
- **Extra large and iPad:** adds the next 12 months as a line with a dot for each big day.
- **Lock Screen:** the days to the next big day.

A day that repeats each year, like a birthday, moves to its next year by itself. A Feb 29 birthday counts down to Feb 28 in years without a Feb 29. A one-time day says it's over for 3 days after it passes, then drops off.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Big Day Countdown code below. Keep the code as it is. My big days are: ______ (name, date, and whether it repeats each year).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget makes no web requests. Your dates live in the widget's `data.json`, which Claude fills when you tell it in the chat. The checked-in `data.json` omits personal values, and a filled copy should never be committed. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

What you tell Claude in the chat, kept in `data.json`. No outside service.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: empty. Claude fills your copy from the chat.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
