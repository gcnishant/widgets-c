# 004 Parking Meter

Tap Parked when you park and the widget saves the time and your spot, then counts down live to the meter limit, so you don't have to guess when you got there.

- **Small:** the time left under a P sign, with Parked or Clear.
- **Medium:** the time left, when the meter runs out and the limit, with minus and plus buttons and Parked or Clear.
- **Large and extra large:** the time left, a bar from when you parked to when the meter runs out, your saved spot (tap it to open Apple Maps), minus and plus buttons, the 30 min, 1 h and 2 h quick picks, and Parked or Clear. Extra large lists each quick pick with the time it would end.

The limit can be anything from 15 minutes to 4 hours. Minus and plus move it by 15 minutes, before you park or while the countdown runs, and the end time moves with it.
- **Lock Screen:** the time left, or how long you've been over.
- **Control:** a Park here button for Control Center, the Lock Screen or the Action button.

You won't get a notification. The widget shows "Almost up" 10 minutes before the limit and turns red when time runs out, then counts how long you've been over.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Parking Meter code below. Keep the code as it is. It saves the time and my spot when I tap Parked, and counts down to the meter limit.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Location:** one request per Parked action, including the Park here control, if permitted. The code requests precise location without a place-name lookup and saves the coordinates rounded to five decimal places, the reported accuracy and the parked time in widget state. Clear removes the saved spot from that state; the next Parked action replaces it.
- **Websites:** none are read. Apple Maps opens only when you tap your spot.
- **Accounts or keys:** none.

## Privacy

The checked-in code makes no web requests. It includes the saved coordinates in an Apple Maps link that opens when you tap the spot. If the host provides approximate location, the saved spot may be less accurate; the larger widget sizes show an estimated accuracy when it exceeds 100 metres. The host controls location access and storage, and clearing widget state does not guarantee deletion of other host-held copies.

If Claude builds this for you, you can check your own copy of `widget.js`: compare its permissions and behavior with this source, including the absence of network requests and runtime assistant calls.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Data source

None. The widget reads no website. Your saved spot opens in [Apple Maps](https://maps.apple.com/) only when you tap it. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
