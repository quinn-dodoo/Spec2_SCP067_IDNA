# IDNA — SCP 067

An interactive shopping street exploring identity and consumption. The shared landing page links to all five shops, each built by one team member.

Public homepage: https://quinn-dodoo.github.io/Spec2_SCP067_IDNA/

## Structure

```text
index.html                 → landing/index.html
landing/                   shared street, loading screen, movement and navigation
  index.html
  landing.css
  landing.js
  landing-config.js
  landing-sound.js         background loop and the shared interface sounds
  sounds/                  the street's music and interface sounds
shops/
  wishify/                 WISHIFY
  reself/                  Reself
  rainbow-electronics/     彩虹电器 - Rainbow Electronics
  serotonin/               The Serotonin Club
  repercussions/           Repercussions
shared/                    shared fonts.css and fonts/
edited-media/assets/       original SVG exports used by the street and Serotonin
.nojekyll                  static GitHub Pages support
```

SVG exports and audio remain in their original folders to avoid needless asset moves. Serotonin-specific runtime images, scripts, vendor files and licenses live inside `shops/serotonin/`. The shops share the font files in `shared/`.

## Owners

| Shop | Member | Folder |
| --- | --- | --- |
| Wishify | Trần Thanh Tâm | `shops/wishify/` |
| Reself | Phan Bảo Như Minh | `shops/reself/` |
| 彩虹电器 - Rainbow Electronics | Đặng Trí Nhân | `shops/rainbow-electronics/` |
| The Serotonin Club | Nguyễn Hoàng Quỳnh Anh | `shops/serotonin/` |
| Repercussions | Nguyễn Thanh Hoài Anh | `shops/repercussions/` |

## Preview and hosting

From the repository root, run `python3 -m http.server 8000`, then open http://localhost:8000/. No framework or build step is required. Root `index.html` redirects to `landing/index.html`. GitHub Pages uses **main**, **/(root)**; keep `.nojekyll`. A feature branch does not change the public site until reviewed and merged into main.

All site paths are relative so they work beneath `/Spec2_SCP067_IDNA/`. Each shop's storefront links to its `index.html` through `landing/landing-config.js`.

The team's code is under [LICENSE](LICENSE) (GPL-3.0), which lists every member's name and SID. Third-party licenses sit beside the files that use them: `shops/serotonin/assets/licenses/`, `shops/rainbow-electronics/licenses/`, `shops/repercussions/vendor/LICENSE.txt` and `shops/wishify/assets/vision/`.
