# 014 Bills Due

Your next bills and the days left for each, from what you tell Claude in the chat. The bill that needs you first leads, with a date stamp on every row.

- **Small:** the next bill, its days left, a Paid button and Undo. Turn the pages for the rest.
- **Medium:** the bills as a list with a date stamp, days left, amount and a Paid button on each.
- **Large:** adds the next bill as a large count of days at the top.
- **Extra large and iPad:** adds the next 30 days as a line with a dot on each due day.
- **Lock Screen:** the next bill and when it's due.

Paid is a mark on the widget only. It pays nothing. A bill that repeats each week, month or year moves on to its next date when you mark it paid. Undo takes back the last mark. A paid one-time bill stays paid while it remains in the feed.

Use real dates in `YYYY-MM-DD` format. Claude can optionally assign each bill a unique, stable string `id` in `data.json`; ask it to keep this ID when updating a bill. Without IDs, the widget distinguishes bills by their name, due date, repeat schedule, amount and duplicate number. Changing those fields can require confirming the Paid mark again. Adding a unique stable ID to one unchanged, unambiguously matched bill preserves its Paid mark. Identical bills should have separate IDs if they need to be tracked independently. If the number of identical bills without IDs changes, their Paid marks must be confirmed again. Older saved Paid marks that cannot be matched unambiguously are not carried forward; confirm those bills again.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Bills Due code below. Keep the code as it is. My bills are: ______ (name, due date, how often it repeats, and the amount if you want it shown). Give every bill a unique stable ID in the feed, and preserve it when I update the bill.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget makes no web requests and links to no bank. Your bills live in the widget's `data.json`, which Claude fills when you tell it in the chat. The checked-in `data.json` omits personal values, and a filled copy should never be committed. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

What you tell Claude in the chat, kept in `data.json`. No outside service.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: empty. Claude fills your copy from the chat.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
