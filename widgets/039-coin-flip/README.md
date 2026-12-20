# 039 Coin Flip

Tap to flip a coin and decide. It keeps a tally of heads and tails, with your last flips in the larger sizes.

- **Small:** the coin, the result, the tally, Flip and Reset.
- **Medium:** a larger coin, the result in words, "Heads n · Tails n", Flip and Reset.
- **Large:** adds a bar of heads against tails and the last 10 flips.
- **Extra large and iPad:** adds the last 20 flips and the longest runs of heads and tails.

The coin is original: a sun for heads and a moon for tails, with no currency or emblem. Each flip is a fresh random pick. The Control Center button flips the coin too.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Coin Flip code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The tally and last flips are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
