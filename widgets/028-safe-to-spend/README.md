# 028 Safe to Spend

What's left of this week's spending budget, and what that leaves per day until the week ends, from a weekly budget and the spending you tell Claude. No bank link.

- **Small:** what's left this week, the amount per day, a +5 button and Undo.
- **Medium:** adds a bar of the budget spent and +10 and +20 buttons.
- **Large:** adds this week's spends as a list.
- **Extra large and iPad:** adds spending by day.
- **Lock Screen:** what's left to spend.
- **Control:** an Add 5 button for Control Center, the Lock Screen or the Action button.

The budget, currency and spends come from what you tell Claude. The quick buttons add small spends on the phone, and Undo removes the last one. Only this week's spends count. Every valid in-week entry counts toward the totals; the receipt shows the latest 40 entries. Use calendar dates in `YYYY-MM-DD` format for feed spends. A spend added with a quick button is kept in widget state rather than the chat-provided feed, so don't tell Claude about it too, or it counts twice. The week starts on Monday or Sunday if you say so, else on your region's first day.

Enter positive budget and spend amounts. Amounts are rounded to the nearest cent; values that round to zero or exceed one trillion currency units, malformed amounts for the current week, and totals above that limit show “Check amounts” instead of an unreliable balance. Correct the feed to restore the balance. The daily estimate is rounded down to the nearest cent; balances and totals are shown to cents when needed (compact Lock Screen amounts may be abbreviated). This widget only does arithmetic on what you tell it. It gives no financial advice.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Safe to Spend code below. Keep the code as it is. My weekly budget is AMOUNT in CURRENCY.

Fill in your own details in place of the capital letters. Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "update my widget with this".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data. Your budget and feed spends are supplied through Claude; quick-button spends are kept in widget state. It never connects to a bank. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
