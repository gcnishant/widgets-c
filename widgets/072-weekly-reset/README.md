# 072 Weekly Reset

A short Sunday checklist with a tick on each task. It clears itself when a new week starts on Sunday.

- **Small:** how many are left, a bar of the week, and the next task to tick.
- **Medium:** adds the list with a ring on each task.
- **Large:** the whole list, with the day each task was done.
- **Extra large and iPad:** adds how many you did in each of the last eight weeks.
- **Lock Screen:** how many are done, with a bar.

The tasks ship as Laundry, Plan meals, Tidy up, Clear inbox, Week plan and Water plants. Put your own in `ITEMS` at the top of the code, 4 to 7 of them. Tap a ticked task again to take it back.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Weekly Reset code below. Keep the code as it is. My tasks are: ______ (4 to 7 short ones).

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. What you tick stays in widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
