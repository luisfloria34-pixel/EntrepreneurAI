# Clean films: interactive, German and English
One folder per film in `films/<mission>/`: `script.json` (what is said, cues, tasks) and `scenes.js` (pictures).
Script words: `^cue:` names a moment, `*` bold, `_` blue, `#` box, `spoken=shown`, `~` a space inside a word, `|` new paragraph.
Most films are written in `texts/*.py`, all five languages side by side; `python3 texts/basics.py` writes their `films/` folders. The pictures come from `auto()` in `engine.js` (list, chat, sum, bars, tiles, steps, big, paper, bull). Films 301 to 306 have hand-made scenes.
`python3 voice.py 301,302` speaks new lines (Supertonic 3, runs locally, voice M1) and finds the time of every word.
`python3 stills.py` makes the pictures behind the play button. `python3 build.py` packs player, scenes and voices for the app. `python3 look.py 301 de` makes a picture sheet.

## Background and languages
- Colours are CSS variables in `player.html` (`--ink`, `--card`, `--soft` ...). `:root[data-th=dark]` is the black version. Never write a fixed grey, white or black into a scene.
- The voice is German for German users and English for everyone else. French, Spanish and Portuguese come from `films/<id>/subs.json` (title, one text per line id, all task texts in the same order as the English film). `build.py` stops when something is missing.
- With captions on, the film shrinks a little and the caption gets its own strip; tasks show the translation small under the spoken text.
