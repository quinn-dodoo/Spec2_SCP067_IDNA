# Adding your shop to IDNA

## 1. Work on your own branch

After the repository owner adds your GitHub account as a collaborator:

```sh
git clone https://github.com/quinn-dodoo/Spec2_SCP067_IDNA.git
cd Spec2_SCP067_IDNA
git switch -c shop/your-shop-name
```

If you already cloned it, pull the latest `main` before creating your branch. Use a pull request for review instead of overwriting shared files or force-pushing.

## 2. Put your experience in its own folder

Use the folder matching your shop:

- `shops/wishify/`
- `shops/reself/`
- `shops/rainbow-electronics/`
- `shops/repercussions/`

Place your entry page at `index.html` inside that folder. Include your own CSS, JavaScript, images, fonts and audio underneath it. Use relative asset paths such as `assets/image.svg`; avoid paths starting with `/`, which break when the repository is hosted below a GitHub Pages project path. Do not copy a nested `.git` folder, `node_modules`, raw video exports or submission ZIP files into the repository.

Keep existing shared `code/`, `edited-media/` and `designed-sounds/` files unchanged unless the team agrees on an integration change. Serotonin already lives in `code/index.html`; it does not need to move.

## 3. Connect the storefront

Change only your shop's `url` in `code/landing-config.js`, leaving its ID and position intact:

| Shop ID | URL, relative to `code/landing.html` |
| --- | --- |
| `tam` | `../shops/wishify/index.html` |
| `hleo` | `../shops/reself/index.html` |
| `nhan` | `../shops/rainbow-electronics/index.html` |
| `nabi` | `../shops/repercussions/index.html` |

Do this after your entry page exists. Until then, keep `url:null` so the visitor sees the Coming soon panel instead of a broken page.

## 4. Return to the street

The street adds `streetX` and `streetCamera` to the entry URL. Use the bounded numeric values when constructing your return link; this keeps the visitor at the same shop:

```html
<a id="back-to-street" href="../../code/landing.html">Back to the street</a>
<script>
const params = new URLSearchParams(location.search);
const x = Number(params.get('streetX'));
const camera = Number(params.get('streetCamera'));
const back = new URL('../../code/landing.html', location.href);
if (params.has('streetX') && Number.isFinite(x)) {
  back.hash = new URLSearchParams({
    x: String(Math.max(65, Math.min(5986, x))),
    camera: String(Math.max(0, Math.min(4131, Number.isFinite(camera) ? camera : 0)))
  }).toString();
}
document.getElementById('back-to-street').href = back.href;
</script>
```

Use the group logo as a second return control if your layout includes it. The street also supplies `returnTo` for advanced integrations; do not blindly navigate to an arbitrary URL received from a query string.

## 5. Check and submit

Run a static server from the repository root and check:

- The landing page opens and your storefront still glows.
- Space opens your experience with all its images and sounds.
- Your exit returns to the correct street position.
- The experience works in a smaller browser window.
- Other shops still open correctly.

Then commit only your intended files and push your branch:

```sh
git add shops/your-shop-folder code/landing-config.js
git commit -m "Add my shop experience"
git push -u origin shop/your-shop-name
```

Open a pull request into `main`. Do not include passwords, API keys or personal configuration files.
