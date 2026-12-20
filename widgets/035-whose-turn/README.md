# 035 Whose Turn

A chore rotation for a home: whose turn it is for each chore, and a Done that passes the chore to the next person.

- **Small:** the chore that has waited longest, whose turn it is, who's next, Done and Undo.
- **Medium:** every chore with whose turn it is, when it was last done, and Done.
- **Large:** adds who is up next overall, the order, and who did each chore last.
- **Extra large and iPad:** adds how many chores each person did in the last 30 days.
- **Lock Screen:** whose turn it is for the chores.

It ships with three example people and chores. Each chore rotates on its own, and they start on different people:

- **People:** Alex, Sam and Jo.
- **Chores:** Dishes, Trash and Laundry.

Undo takes back the last Done, and can go back many steps.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Whose Turn code below. Keep the code as it is.

To use your own, add: "Change the people to ______ and the chores to ______." Changing the people later starts the history over, since it is kept by each person's place in the list. Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data. The Dones are kept in widget state. The checked-in widget code makes no web requests.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code. The people and chores are in `PEOPLE` and `CHORES` at the top.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
