# Phonetic Me

[![Live site](https://img.shields.io/website?url=https%3A%2F%2Fiinaveedahmed.github.io%2Fphonetic%2F&label=live%20site&up_message=online&up_color=22cfa7)](https://iinaveedahmed.github.io/phonetic/)
[![License: GPL v3](https://img.shields.io/badge/license-GPLv3-blue)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/iinaveedahmed/phonetic/gh-pages)](https://github.com/iinaveedahmed/phonetic/commits/gh-pages)
![JavaScript](https://img.shields.io/badge/JavaScript-no%20framework-f7df1e?logo=javascript&logoColor=black)
![Dependencies: none](https://img.shields.io/badge/dependencies-none-22cfa7)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ffcb45)](#contributing)

Spell out flight numbers, license plates and booking references in the NATO phonetic alphabet, or one of nine others.

**[Open Phonetic Me](https://iinaveedahmed.github.io/phonetic/)**

[![Departure board spelling BA4821 SYD in the NATO alphabet](asst/twitter.jpg)](https://iinaveedahmed.github.io/phonetic/)

## Features

- **Converts as you type**, one flap per character, on an airport-style departure board
- **Letters and digits** in all ten alphabets, with radio forms such as "Fower" and "Niner" for NATO
- **Letter groups**: German "Sch" and "Ch", Spanish "Ch" and "Ll"
- **Accented letters**: uses the alphabet's own word, or falls back to the plain letter
- **Copy** the result with word and line breaks kept
- **Light and dark** themes that follow the device
- **Accessible**: works by keyboard, announces results to screen readers, and stays still when the device asks for reduced motion

## Alphabets

| Alphabet | "A1" |
|---|---|
| NATO & International Aviation | Alfa One |
| British Forces 1952 | Abel One |
| RAF 1942-43 | Apple One |
| Telecom B | Alfred One |
| British A or International | Amsterdam One |
| NY Police | Adam One |
| French | Anatole Un |
| German | Anton Eins |
| Italian | Ancona Uno |
| Spanish | Antonio Uno |

## Keyboard shortcuts

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>K</kbd> | Go to the text box |
| <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>C</kbd> | Copy the whole result, while the board is focused |

## Run it locally

There is nothing to install or build.

```bash
git clone https://github.com/iinaveedahmed/phonetic.git
cd phonetic
python3 -m http.server 8080
```

Then open <http://localhost:8080>. Opening `index.html` directly also works.

Run the tests with a current version of Node.js:

```bash
node --test
```

## Project structure

| Path | Purpose |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `dictionary.js` | The alphabets |
| `converter.js` | Text conversion, independent of the page |
| `process.js` | Page behaviour |
| `test/` | Tests |
| `asst/` | Icons, web app manifest and share image |

To add an alphabet, add an entry to `dictionary.js` with a word for every letter A-Z and digit 0-9. The page picks it up automatically, and the tests check that nothing is missing.

## Browser support

Chrome and Edge 105+, Firefox 121+, Safari 15.4+.

## Deployment

GitHub Pages serves the root of the `gh-pages` branch, so pushing to it updates the live site.

## Contributing

1. Fork the repository and create a branch from `gh-pages`
2. Make your change and run `node --test`
3. Open a pull request

## License

© 2024 [Inatiqo Pty Ltd](https://inatiqo.com/). Licensed under the [GNU General Public License v3.0](LICENSE).

## Changelog

### v3.0.0 (December 2026)
- New departure-board design with animated flaps and background
- Digits, letter groups and accent fallback
- Copied text keeps word and line breaks
- Fixed the web app manifest's start address and icon paths
- Removed jQuery, Font Awesome and Google Analytics
- Added tests and clarified the GPLv3 license

### v2.0.0 (2024)
- Redesigned interface with copy button and keyboard shortcuts

### v1.0.0
- Initial release
