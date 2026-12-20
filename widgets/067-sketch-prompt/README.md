# 067 Sketch Prompt

One drawing idea a day from a list of 105, with a Drew it tick and the days you drew this week.

- **Small:** today's prompt, Drew it and Another.
- **Medium:** adds this week as seven pencil marks.
- **Large:** a bigger prompt and this week with its weekdays.
- **Extra large and iPad:** adds the last four weeks and the earlier prompts, ticked where you drew.
- **Lock Screen:** the days drawn this week, and the prompt in the wide size.
- **Control:** tick Drew it from Control Center, the Lock Screen or the Action button.

The prompt changes at midnight. Another shows a different prompt for the rest of the day. Tap Drew it again to take today back. Drawing history records dates in widget state, not the drawings themselves.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Sketch Prompt code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. Drawing dates are stored in host-managed widget state.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
