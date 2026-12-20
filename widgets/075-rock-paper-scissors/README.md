# 075 Rock Paper Scissors

Play rock paper scissors against the widget, with a running score.

- **Small:** the score, both hands from the last round with who won, three hand buttons and a reset.
- **Medium:** your hand and the widget's face off around the score, with the three hand buttons and a reset.
- **Large:** larger hands, then your last 12 rounds, or who beats whom before your first round.
- **Extra large and iPad:** adds how often you won, the ties and the hand you pick most.

The widget picks its hand at random on the phone at the moment you tap, so it can't see yours first. Reset sets the score back to 0 : 0.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Rock Paper Scissors code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the score, your last 12 rounds and how many rounds you played on each of the last 30 days.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
