# 033 Box Breathing

A short box breathing guide: tap Start for 4 rounds of breathe in for 4 seconds, hold for 4, breathe out for 4 and hold for 4. The phase word and a lit side of the square move on by themselves, with a live countdown for each phase.

- **Small:** the phase or today's count, and Start or Stop.
- **Medium:** the square with the phase, its countdown and the round, beside today's sessions and Start or Stop.
- **Large:** adds the four steps and the last 7 days.
- **Extra large and iPad:** adds a session bar and 4 weeks of days.
- **Lock Screen:** the phase and its countdown during a session, and today's count otherwise.

A session takes 64 seconds. Only finished sessions count, and the count starts again at midnight. The Control Center button starts or stops a session.

The widget makes no claims about health. It can't play a sound or vibrate, so follow it with your eyes.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Box Breathing code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The sessions you finish are counted by day, kept in widget state for 5 weeks. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
