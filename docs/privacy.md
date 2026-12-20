# Privacy and data handling

These widgets are source templates intended to run in the Claude app. The repository does not operate a widget backend, collect analytics through the checked-in widget code, or supply shared API credentials. It cannot control the host app, a user's modified copy, or external services. A widget that makes no web requests is not a guarantee that host-managed information stays on the device. Permission and privacy wording in widget manifests describes the intended behavior of the checked-in widget code, not a promise about how the host app handles chat, state or Lock Screen rendering.

## Network and location

The checked-in code declares a narrow permission set in [the allowlist](../.github/widget-checks.json). These are the widgets with network or location access. No checked-in widget declares a connected app:

| Widget | Data involved | When / destination |
| --- | --- | --- |
| [Coding Streak](../widgets/001-coding-streak/) | Configured GitHub username | Public contribution page at github.com, on load, scheduled refresh and manual refresh |
| [Umbrella Today](../widgets/002-umbrella-today/) | Configured city coordinates, rounded to two decimal places | Open-Meteo weather request, on load, scheduled refresh and manual refresh |
| [Air Check](../widgets/003-air-check/) | Configured city coordinates, rounded to two decimal places | Open-Meteo air-quality request, on load, scheduled refresh and manual refresh |
| [Parking Meter](../widgets/004-parking-meter/) | Device location, parked time and reported accuracy | One location request per Parked action (including the Park here control), if permitted; coordinates in a user-opened Apple Maps link |

The three data-fetching widgets request refresh intervals; the host determines actual timing. Third-party services may receive your IP address and ordinary request metadata in addition to the parameters above. The weather widgets do not request device location. Rounding coordinates does not guarantee anonymity; configure a general city point rather than a home or other private location. A source-credit link, if displayed, opens the provider's website when tapped. See [data sources](data-sources.md) for service terms and request behavior.

Parking Meter requests precise location without a place-name lookup and saves coordinates rounded to five decimal places, reported accuracy and the parked time in widget state. It makes no web requests itself. Clear removes the current saved spot from widget state; the next Parked action replaces it. This does not guarantee deletion of host-managed copies or data already shared with Maps.

## Chat, settings and widget state

Some widgets ask you for custom information in Claude chat, including schedules, bills, dates, personal notes and health-related logs. The checked-in `data.json` templates omit personal values. Information you enter in Claude is handled under the host's own terms, privacy controls and retention policies. See [Anthropic's Privacy Center](https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data) for consumer chat retention information; other plans may have different provisions.

Widgets can also store state through the host app, such as a timer, a selected item or a saved parking spot. This repository does not determine how the host app stores, syncs, backs up or deletes that state. Clearing state or removing a widget is not a guarantee that chat history, backups or other copies have been erased. Avoid entering sensitive information unless you are comfortable with the relevant processing.

## Lock Screen and visible data

Some widget display elements use `privacy: true` to request private rendering. This is not a guarantee of native redaction on every device, widget size or OS version. Review **Settings > Face ID & Passcode** (or **Touch ID & Passcode**) > **Allow Access When Locked** and disable widget access if needed; see [Apple's Lock Screen guide](https://support.apple.com/guide/iphone/turn-on-lock-screen-features-iph9a2a69136/ios). Verify the actual locked and unlocked views on your device with synthetic data before using sensitive values. Review screenshots for visible details as well as metadata before sharing.

## Before installing or sharing

- Read the widget README and inspect its code. Compare any permission prompt with the documented permissions, and decline unexpected requests.
- Do not paste API credentials into shared widget code or commit customized data, real coordinates, personal account names, unredacted screenshots, or chat transcripts.
- If you modify the code, re-review its data access and permissions. The repository checks do not cover changes made within your own copy.
- Remove private values from a copy before sharing it; review image pixels as well as metadata.

The automated checks catch a defined set of patterns, not every form of personal information or every behavior at runtime. See [automatic checks](checks.md) for limitations. Report security or privacy concerns using the [security policy](../SECURITY.md).
