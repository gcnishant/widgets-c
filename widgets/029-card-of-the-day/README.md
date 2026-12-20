# 029 Card of the Day

A flashcard of the day from cards you give Claude: the front shows, Flip shows the back, and Got it or Again picks the next card.

- **Small:** the card and one row of buttons.
- **Medium:** adds which side is showing and how many cards are due.
- **Large:** adds the deck name and what comes next.
- **Extra large and iPad:** adds the next cards and when they're due.
- **Lock Screen:** how many cards are due and the current front.

Again brings a card back later the same day. Each Got it in a row pushes it out further: 1, 3, 7, 14, then 30 days. Short cards read best on the small size.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Card of the Day code below. Keep the code as it is. Here are my cards, one per line as front = back:

Put your cards on the lines after it, for example `Capital of Peru = Lima`. Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "update my widget with this".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your cards come from the data feed; progress is kept in widget state. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
