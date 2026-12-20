# 096 Guitar Chord

A new guitar chord every day, drawn as a finger diagram in standard tuning.

- **Small:** the chord name and the full finger diagram, with a button for the next chord.
- **Medium:** the chord name, its notes and the diagram, with buttons for the previous chord, the next chord and back to today.
- **Large:** a bigger diagram with the note each string plays under it, each note's role in the chord (root, 3rd, 5th and so on), and Previous, Today and Next buttons.
- **Extra large and iPad:** everything in large, plus the chords coming up over the next few days.

The widget has a built-in list of 47 common chords: the open major and minor chords, sevenths, major and minor sevenths, sus2, sus4, add9 and the usual barre chords, each in its standard shape. Every shape was checked by a script that works out the note on each string and compares it with the chord's notes, and against public chord charts. The diagram shows the nut or the starting fret, an X for a muted string, an O for an open string, numbered finger dots and the barre.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Guitar Chord code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It only remembers which chord you are browsing today, and that resets at midnight.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
