# 034 Journal Prompt

One writing prompt a day from a built-in list of 128, so you have something to start from when you open your journal. It changes at midnight.

- **Small:** today's prompt, Another and a tick for Wrote it.
- **Medium:** the prompt in large type, how many days you wrote this week, Wrote it and Another.
- **Large:** adds the date and a week of days.
- **Extra large and iPad:** adds yesterday's and tomorrow's prompts.
- **Lock Screen:** days written this week.

Another shows a different prompt, and the widget goes back to the day's prompt at midnight. Wrote it marks today; tap it again to clear it. You write wherever you like: the widget keeps no text.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Journal Prompt code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Only the days you mark are kept, in widget state, for 60 days. Nothing you write goes into the widget. The checked-in widget code makes no web requests. The 128 prompts are original, written for this repo and shared under its MIT license. None touch religion, health, weight, money or trauma.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code, with all 128 prompts in it.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
