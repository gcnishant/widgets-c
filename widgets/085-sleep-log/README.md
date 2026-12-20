# 085 Sleep Log

Tap Bedtime when you go to bed and I'm up when you wake, and see last night's sleep and your weekly average.

- **Small:** last night's hours, or how long you've been asleep, with the Bedtime or I'm up button and Undo.
- **Medium:** adds a ring that fills out of 10 hours, and your bed and wake times.
- **Large:** adds the last 7 nights as bars and their average.
- **Extra large and iPad:** adds your recent nights with bed time, wake time and hours.
- **Lock Screen:** last night's hours and the week's average, or the time you went to bed.
- **Control Center:** a Bedtime or I'm up button.

A night belongs to the day you wake up, and a nap that day adds to its total. A sleep under 20 minutes is not kept, and a bedtime with no wake-up after 18 hours is dropped as forgotten. Undo takes back the last tap for 12 hours. The widget only logs and adds up your taps: it gives no advice.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Sleep Log code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your bed and wake times stay in widget state. The checked-in widget code makes no web requests. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

Your own taps. No outside source.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
