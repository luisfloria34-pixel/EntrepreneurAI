# Clean films: interactive, German and English
One folder per film in `films/<mission>/`: `script.json` (what is said, cues, tasks) and `scenes.js` (pictures).
Script words: `^cue:` names a moment, `*` bold, `_` blue, `#` box, `spoken=shown`, `~` a space inside a word, `|` new paragraph.
`python3 voice.py 301` speaks new lines (Supertonic 3, runs locally, voice M1) and finds the time of every word.
`python3 build.py` packs player, scenes and voices for the app. `python3 look.py 301 de` makes a picture sheet.
