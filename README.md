# IDNA — SCP 067

An interactive shopping street exploring identity and consumption. Only the shared landing page and **The Serotonin Club** are implemented. The other four storefronts show Coming Soon until their owners upload their experiences.

Public homepage: https://quinn-dodoo.github.io/Spec2_SCP067_IDNA/

## Structure

```text
index.html                 → landing/index.html
landing/                   shared street, loading screen, movement and navigation
  index.html
  landing.css
  landing.js
  landing-config.js
shops/
  serotonin/               complete existing experience, local assets, tests, vendor library
  wishify/                 README-only placeholder
  reself/                  README-only placeholder
  rainbow-electronics/     README-only placeholder
  repercussions/           README-only placeholder
shared/                    shared fonts.css and fonts/
edited-media/assets/       original SVG exports used by the street and Serotonin
designed-sounds/           existing Serotonin audio and provenance
docs/                      handoff, structure and verification notes
CONTRIBUTING.md             team workflow and street return integration
.nojekyll                  static GitHub Pages support
```

SVG exports and audio remain in their original folders to avoid needless asset moves. Serotonin-specific runtime images, scripts, vendor files and licenses live inside `shops/serotonin/`. Both completed experiences use the same shared font files.

## Owners

| Shop | Member | Folder |
| --- | --- | --- |
| Wishify | Trần Thanh Tâm | `shops/wishify/` |
| Reself | Nguyễn Thanh Hoài Anh | `shops/reself/` |
| 彩虹电器 - Rainbow Electronics | Đặng Trí Nhân | `shops/rainbow-electronics/` |
| The Serotonin Club | Nguyễn Hoàng Quỳnh Anh | `shops/serotonin/` |
| Repercussions | Phan Bảo Như Minh | `shops/repercussions/` |

## Preview and hosting

From the repository root, run `python3 -m http.server 8000`, then open http://localhost:8000/. No framework or build step is required. Root `index.html` redirects to `landing/index.html`. GitHub Pages uses **main**, **/(root)**; keep `.nojekyll`. A feature branch does not change the public site until reviewed and merged into main.

All site paths are relative so they work beneath `/Spec2_SCP067_IDNA/`. Only Serotonin has an active URL in `landing/landing-config.js`. See [CONTRIBUTING.md](CONTRIBUTING.md) before uploading a shop or changing shared files.

Existing third-party attribution and licenses are preserved in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), `LICENSE` and `shops/serotonin/licenses/`.
