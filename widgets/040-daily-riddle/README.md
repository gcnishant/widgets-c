# 040 Daily Riddle

A riddle a day, with a tap to reveal the answer. The answer covers itself again at midnight, when the next riddle comes.

- **Small:** the riddle and Reveal; after the tap, the answer and Hide.
- **Medium:** the riddle in large type, with the answer slot and Reveal.
- **Large:** adds the date and yesterday's riddle with its answer.
- **Extra large and iPad:** adds the riddle from 2 days ago, and tomorrow's riddle with its answer kept back.

There are 109 riddles, one per day of the year, and then they come round again.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Daily Riddle code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Only the days you revealed are kept, in widget state. The checked-in widget code makes no web requests. The riddles are traditional folk riddles or original ones written for this repo, shared under its MIT license. None is copied from a puzzle book.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code, with all 109 riddles in it.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
