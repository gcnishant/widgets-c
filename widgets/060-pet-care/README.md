# 060 Pet Care

Whether each pet has been fed and walked today. Tap a task to tick it, and the ticks clear at midnight.

- **Small:** how many tasks are done, with a button for the next one.
- **Medium:** a ring that closes as you tick, beside the first three tasks.
- **Large:** a card for each pet with its tasks, and the week.
- **Extra large and iPad:** adds the time you ticked each task today.
- **Lock Screen:** how many tasks are done, and the next one.

The pets are placeholders: a dog called Buddy who is fed and walked, and a cat called Luna who is fed. To use your own, set `PETS` at the top of `widget.js`, or ask Claude to change them when you paste the code. A pet's kind can be dog, cat, bird, fish or rabbit.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Pet Care code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the ticks and their times for 30 days.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
