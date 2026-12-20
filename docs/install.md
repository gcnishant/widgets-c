# Getting a widget onto your Home Screen

These widgets are intended for the Claude app on iPhone or iPad (iOS 26.4 or later). A widget can't be shared directly from one person to another, so each person asks Claude to make their own copy. This independent community project is in beta: [offline tests](checks.md) exercise the checked-in templates, but not every physical device, layout or OS version has been validated. The host app can change its behavior or availability. Try a widget with synthetic data first and review [privacy and data handling](privacy.md) before sharing personal information or enabling permissions.

## Steps

1. **Pick a widget.** Open its folder under `widgets/` and read its README. It has the request to paste and says what the widget needs from you, such as a username.
2. **Ask Claude.** In the Claude app, paste the request from the README together with the contents of the widget's `widget.js`. Fill in anything personal the request asks for.
3. **Open it.** When Claude has made the widget, open it from Artifacts in the Claude app.
4. **Allow what it needs.** If the app shows **Review** or **Allow**, check what the widget asks for. Each widget's README lists its websites and location permissions, so you can compare. Decline unexpected requests.
5. **Add it to your Home Screen.** Touch and hold an empty spot on the Home Screen, tap **Edit**, then **Add Widget**, find **Claude**, and pick **Widgets**. Choose a size and add it.

## Changing a widget

Ask Claude in the same chat to change it, for example "make the grid show 10 weeks". Claude updates your copy.
