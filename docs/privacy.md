# Privacy and data handling

These widgets are source templates intended to run in the Claude app. The repository does not operate a widget backend, collect analytics through the checked-in widget code, or supply shared API credentials. It cannot control the host app, a user's modified copy, or external services.

## Network and location

The checked-in code declares a narrow permission set in [the allowlist](../.github/widget-checks.json). At the time of writing, these are the widgets with network or location access:

| Widget | Data involved | When / destination |
| --- | --- | --- |
| [Coding Streak](../widgets/001-coding-streak/) | Configured GitHub username | Public contribution page at github.com, periodically and on refresh |
| [Umbrella Today](../widgets/002-umbrella-today/) | Configured city coordinates, rounded to two decimal places | Open-Meteo weather request, periodically and on refresh |
| [Air Check](../widgets/003-air-check/) | Configured city coordinates, rounded to two decimal places | Open-Meteo air-quality request, periodically and on refresh |
| [Parking Meter](../widgets/004-parking-meter/) | Device location when you tap Parked; saved coordinates if you open Maps | Stored as widget state; tapping the maps link opens Apple Maps with the coordinates |

Third-party services may receive your IP address and ordinary request metadata in addition to the parameters above. The weather widgets do not request device location. Parking Meter does not automatically fetch a map or geocode the location. See [data sources](data-sources.md) for service terms and request behavior.

## Chat, settings and widget state

Some widgets prompt you to provide custom information in Claude, such as a schedule, bills, dates, or personal notes. The checked-in `data.json` templates omit those personal values. Information you type into Claude is handled by the Claude app under its own terms and privacy controls; it is not accurate to promise that information shared in a chat never leaves the device.

A widget can also store state in the host app, for example a timer, a selected item, or a saved parking spot. This repository does not determine how the host app stores, syncs, backs up or deletes its state. Review the host's settings and privacy policy, and avoid putting sensitive information into a widget unless you are comfortable with the relevant processing.

## Before installing or sharing

- Read the widget README and inspect its code. Compare any permission prompt with the documented permissions, and decline unexpected requests.
- Do not paste API credentials into shared widget code or commit customized data, real coordinates, personal account names, unredacted screenshots, or chat transcripts.
- If you modify the code, re-review its data access and permissions. The repository checks do not cover changes made within your own copy.
- Remove private values from a copy before sharing it; review image pixels as well as metadata.

The automated checks catch a defined set of patterns, not every form of personal information or every behavior at runtime. See [automatic checks](checks.md) for limitations. Report security or privacy concerns using the [security policy](../SECURITY.md).
