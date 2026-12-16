# IDNA — SCP 067

A shared interactive shopping street exploring identity, consumer culture and overconsumption. Each shop holds a team member's individual experience.

**COMM2754 · Digital Media Specialization 1 · RMIT University Vietnam · 26t3**

## Run the website

Open `index.html` in a browser to enter the street. No build step or package installation is required. For local development, serve the repository with a static web server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`. Keep the folder structure intact so artwork, audio and fonts resolve correctly. The viewport scales a 1920 × 1080 composition; the street world is 6051 × 1080.

Hold **← / →** to skate. Release to coast and stop. A nearby shop glows; press **Space** or its on-screen name to enter. The Info button contains the project statement; the menu explains how to play.

## Shops

| Experience | Team member | Status / location |
| --- | --- | --- |
| Wishify | Trần Thanh Tâm | Add experience in `shops/wishify/` |
| Reself | Nguyễn Thanh Hoài Anh | Add experience in `shops/reself/` |
| 彩虹电器 - Rainbow Electronics | Đặng Trí Nhân | Add experience in `shops/rainbow-electronics/` |
| The Serotonin Club | Nguyễn Hoàng Quỳnh Anh | Connected: `code/index.html` |
| Repercussions | Phan Bảo Như Minh | Add experience in `shops/repercussions/` |

The four unconnected storefronts currently show a Coming soon panel. Their routes stay unset until each experience is added.

## Team contributions

Read [CONTRIBUTING.md](CONTRIBUTING.md) before uploading your shop. Work in your own shop folder and branch; open a pull request so the shared street stays working. The repository owner must grant collaborators access before they can push branches here.

- `index.html` — entry point, opens the team landing page.
- `code/landing.html`, `landing.css`, `landing.js` — shared street and UI.
- `code/landing-config.js` — shop names, storefront positions and links.
- `code/index.html` and the other existing code files — Serotonin interior and generative artwork.
- `code/assets/`, `edited-media/assets/`, `designed-sounds/` — existing site assets; preserve their relative paths.
- `shops/` — independent teammate experiences.
- `docs/serotonin-handoff.md` — detailed implementation and earlier validation notes.

Large raw source media, submission archives and local screenshots are intentionally excluded from Git. The supplied SVG exports and the runtime images/audio needed by the website are included.

## Optional GitHub Pages hosting

The site is ready for static hosting. To publish from this repository, the owner can select **Settings → Pages → Deploy from a branch → main → / (root)**. `.nojekyll` keeps the static assets intact. Pushing the repository alone does not enable Pages.

## Credits and licenses

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for supplied artwork, fonts, original audio, p5.js and AI-assisted development credits. The existing code license is preserved in [LICENSE](LICENSE); it does not relicense artwork or third-party assets.
