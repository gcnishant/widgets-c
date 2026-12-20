# 024 Sober Days

A quiet day counter for a fresh start: how many days since your start date, the next milestone, and the money saved at a daily amount you choose.

- **Small:** the day count and the next milestone.
- **Medium:** adds the start date, a bar to the next milestone and the money saved.
- **Large:** adds a row of milestones from 1 day to 1 year.
- **Extra large and iPad:** adds the next milestones with their dates and the sum saved by each.
- **Lock Screen:** the day count and the next milestone, in neutral words.

The start date and the daily amount come from what you tell Claude. With no start date yet, Start today sets it. Start again asks for a second tap before it sets today as the new start. Milestones are 1, 7, 14, 30, 60, 90 and 180 days, then each year.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Sober Days code below. Keep the code as it is. My start date is YYYY-MM-DD and I used to spend about AMOUNT a day.

Fill in your own details in place of the capital letters. Claude keeps them in the widget's `data.json`, which ships empty here. To change them later, tell Claude in the same chat, for example "update my widget with this".

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget never says what the count is about: it uses only words like "Days", "Next milestone" and "Saved". The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data. Your start date and amount are supplied through Claude and used from the data feed. The checked-in widget code makes no web requests.

Information entered in Claude chat is handled under the host's privacy and retention policies. See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `data.json`: the empty shape of what you tell Claude. Never commit a filled copy.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
