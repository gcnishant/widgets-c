# 049 Leftovers

Days since each dish went in the fridge, oldest first, from dishes and dates you give Claude. The label turns amber at day 3 and red after day 4.

- **Small:** the oldest dish's day count and state, with a Gone button. Turn the pages for the others.
- **Medium:** two dishes a page, each with its tape label and a tick to mark it gone.
- **Large:** the oldest dish on top, then the list.
- **Extra large and iPad:** adds how many dishes are fresh, to use soon and too old.
- **Lock Screen:** how many leftovers to use soon.

The colors follow the common food-safety advice to eat leftovers within 3 to 4 days. It's a reminder, not a safety check: when in doubt, throw it out. Gone is a mark on the widget only, and Undo takes back the last one.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Leftovers code below. Keep the code as it is. In the fridge now: ______ (dish and the day it went in).

Claude keeps them in the widget's `data.json`, which ships empty here. To add a dish later, tell Claude in the same chat, for example "soup went in today".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your dishes stay in the widget on your phone, and nothing is sent anywhere.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
