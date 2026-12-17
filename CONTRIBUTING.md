# Contributing to IDNA

## Work in your own shop

Choose your folder and branch:

| Owner | Folder | Branch |
| --- | --- | --- |
| Quỳnh Anh | `shops/serotonin/` | `shop/serotonin` |
| Thanh Tâm | `shops/wishify/` | `shop/wishify` |
| Hoài Anh | `shops/reself/` | `shop/reself` |
| Trí Nhân | `shops/rainbow-electronics/` | `shop/rainbow-electronics` |
| Bảo Như Minh | `shops/repercussions/` | `shop/repercussions` |

The four unfinished folders contain instructions only. Upload your existing website there: `index.html`, CSS, JavaScript, `assets/`, `fonts/` and optional `audio/`. Your internal layout can vary. Use relative URLs such as `assets/image.svg`, never `/assets/image.svg`. Do not upload nested `.git`, `node_modules`, secrets or submission ZIPs.

## Branch, commit, push and review

First clone the repository, or pull the latest main in your existing clone. Example for Wishify (substitute your folder and branch):

```sh
git clone https://github.com/quinn-dodoo/Spec2_SCP067_IDNA.git
cd Spec2_SCP067_IDNA
git switch main
git pull --ff-only origin main
git switch -c shop/wishify
# Copy your website into shops/wishify/, then preview it.
git add shops/wishify
git commit -m "Add Wishify experience"
git push -u origin shop/wishify
```

On GitHub choose **Compare & pull request**, base **main**, compare your branch. Describe the changes and tests, attach screenshots if helpful, and request a teammate's review. Do not push directly to main or merge automatically. For an existing branch use `git switch shop/wishify` instead of creating it again. Collaborators need repository write access from the owner; this refactor does not change permissions.

Modify only your own shop folder by default. Changes to `landing/`, `shared/`, `edited-media/assets/`, navigation or another member's work require team review. Keep the existing storefront artwork.

## Connect a completed shop

After your `index.html` actually exists, include a reviewed change to **only your entry's `url`** in `landing/landing-config.js`:

| ID | Intended URL relative to landing/index.html |
| --- | --- |
| tam | `../shops/wishify/index.html` |
| hleo | `../shops/reself/index.html` |
| nhan | `../shops/rainbow-electronics/index.html` |
| qa | `../shops/serotonin/index.html` (already active) |
| nabi | `../shops/repercussions/index.html` |

Keep the other unfinished entries `url: null`. Preserve IDs, names, coordinates, sizes, artwork and ordering. Null entries open the existing Coming Soon panel.

## Return to the same street location

Landing adds `streetX`, `streetCamera` and `returnTo` query parameters when entering a shop. Serotonin already restores the position. Future shops can use this at their top-level `index.html`:

```html
<a id="back-to-street" href="../../landing/index.html">Back to the street</a>
<script>
const params = new URLSearchParams(location.search);
const back = new URL('../../landing/index.html', location.href);
const x = Number(params.get('streetX'));
const camera = Number(params.get('streetCamera'));
if (params.has('streetX') && Number.isFinite(x)) {
  back.hash = new URLSearchParams({
    x: String(Math.max(65, Math.min(5986, x))),
    camera: String(Math.max(0, Math.min(4131, Number.isFinite(camera) ? camera : 0)))
  }).toString();
}
document.getElementById('back-to-street').href = back.href;
</script>
```

Use this same destination for your group logo. Construct the known local landing URL rather than blindly navigating to arbitrary `returnTo` input. If your experience has nested pages, carry the coordinates through navigation and adjust the relative path. Direct visits without coordinates return to the start of the street.

## Check before requesting review

Run `python3 -m http.server 8000` from the repository root. Check street → your shop → street, including position/camera restoration. Check arrows, Space, responsive panels, images/fonts/audio, and browser console/network errors. Also serve the repository beneath `/Spec2_SCP067_IDNA/` to catch absolute-path mistakes. Never activate another shop's URL before its entry page exists.

The executable structure regression test is `docs/tests/project-structure.cjs`. It accepts `BASE_URL`, `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` environment variables. Historical Serotonin tests live in `shops/serotonin/tests/`; some record earlier design requirements and are not a current full-suite contract.
