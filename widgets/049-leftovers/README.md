# 049 Leftovers

Days since each dish went in the fridge, oldest first, from dishes and dates you give Claude. The label turns amber at day 3 and red after day 4.

- **Small:** the oldest dish's day count and state, with a Gone button. Turn the pages for the others.
- **Medium:** two dishes a page, each with its tape label and a tick to mark it gone.
- **Large:** the oldest dish on top, then the list.
- **Extra large and iPad:** adds how many dishes were stored 0–2 days ago, are due for a reminder, are past 4 days, or need their date checked.
- **Lock Screen:** how many leftovers need your attention.

The date reminders follow the [USDA's leftover storage guidance](https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely). Age alone does not establish food safety; refrigeration temperature and handling matter. It's a reminder, not a safety check. Invalid or future storage dates remain visible as "Check date" rather than being marked fresh. A future date stays flagged until corrected or the batch is re-added, even after that date arrives. Gone is a mark on the widget only, and Undo takes back the last one. If you have identical dishes from the same date, ask Claude to give each batch a stable unique ID; changing the number of indistinguishable batches can require confirming Gone marks again. Until unique IDs distinguish the batches, a future date can remain flagged across ID changes.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Leftovers code below. Keep the code as it is. In the fridge now: ______ (dish and the day it went in, as YYYY-MM-DD). Give each batch a unique stable ID and keep it when updating the feed.

Claude keeps them in the widget's `data.json`, which ships empty here. To add a dish later, tell Claude in the same chat, for example "soup went in today".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your dish details come from the data feed. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
