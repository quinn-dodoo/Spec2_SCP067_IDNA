# Repercussions

Repercussions is an interactive clock artwork about consumption and its wider consequences. The local web experience has two parts.

- The reception screen introduces the experience through the receptionist, display shelves and welcome dialogue.
- The artwork screen presents the clock. Drag the hands to change time and collect goods, use Flip to switch between the front, back and split views, and open the cart to review selections. Collecting 15 goods activates Chaos mode.
- The canvas fills the browser viewport and targets 30 frames per second. At a 1920 × 1080 viewport, the canvas uses those dimensions. It resizes with the browser window.

## Run locally

Use a static web server from this folder. For example, with Python installed, open a terminal here and run:

```powershell
python -m http.server 8000
```

Then visit <http://localhost:8000/>. Opening `index.html` directly with a `file://` URL is not recommended because the artwork loads local SVG, image and audio assets and uses browser audio APIs.

## Project files

- `index.html` contains the reception and artwork interface.
- `style.css` contains the layout, typography and responsive styles.
- `sketch.js` contains the p5.js drawing, clock, interaction, dialogue and audio logic.
- `assets/`, `goods/` and `hands/` contain the SVG, image, font and audio assets used by the site.

## Libraries and network use

- p5.js 1.11.1 is loaded from cdnjs in `index.html`. Its license is LGPL 2.1. See `LICENSES/LGPL-2.1.txt` and `LICENSES/README.md`.
- DM Mono and Space Grotesk are loaded from Google Fonts by `style.css`.
- Browser-native `Audio` and Web Audio APIs handle sound. The project does not load p5.sound.

The page can be served locally without installing a package manager or building the project. Internet access is needed for the p5.js and Google Fonts CDNs. Local artwork assets are served from this folder.

## Licensing

The project source code is distributed under GNU GPL version 3.0. The full license text is in `LICENSE`. Third-party software keeps its own license. User-provided artwork, fonts and media are not relicensed by this notice.
