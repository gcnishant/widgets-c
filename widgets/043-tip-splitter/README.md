# 043 Tip Splitter

Each person's share of a bill with the tip, set by taps: the bill, the tip and the number of people.

- **Small:** each person's share and the total, with buttons for one more or one fewer person.
- **Medium:** adds steppers for the bill (in $5 steps), the tip and the people, and a table of 12 places with the taken ones filled.
- **Large:** adds the sum written out, bill steps of $1 and $10, and tip choices of 15, 18, 20 and 25%.
- **Extra large and iPad:** adds what each person pays at the other tips.

Each share is rounded up to the cent, so the shares can add up to a few cents more than the total. The currency is US dollars: to change it, set `CURRENCY` at the top of `widget.js` (for example "EUR").

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Tip Splitter code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps only the last bill, tip and number of people.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
