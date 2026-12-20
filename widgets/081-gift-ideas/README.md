# 081 Gift Ideas

A private list of gift ideas for each person, from what you tell Claude.

- **Small:** one idea a page with who it's for and a tick. Turn the pages for the rest.
- **Medium:** one idea a page with the person and their date, and how many ideas are left to get.
- **Large:** the ideas as a list, each with its person, date and tick.
- **Extra large and iPad:** adds each person with how many of their ideas you've got.

People with a date coming up come first, and an idea listed twice for the same person shows once. Got it is a mark on the widget only, and the order never changes when you tick, so the next tick stays under your finger. Names and ideas are hidden on a locked iPhone when Lock Screen Widgets is off in Settings.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Gift Ideas code below. Keep the code as it is. My gift ideas are: ______ (each person, their ideas, and a date if there is one).

Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "add a book light for Sam".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your list stays in the widget on your phone, and nothing is sent anywhere. The widget has no Lock Screen sizes, so the list stays off the Lock Screen.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
