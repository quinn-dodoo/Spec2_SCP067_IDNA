# Reself

Owner: Nguyễn Thanh Hoài Anh.

Reself is an interactive identity and consumption experience. `index.html` is the reception page; choosing to continue opens `mainpage.html`, where the identity artwork is generated.

## Run locally

From the repository root, run `python3 -m http.server 8000`, then visit `/shops/reself/`. The page uses relative asset paths and loads p5.js 2.3.4 from a CDN.

The experience keeps its images in `assets/`, stylesheets in `css/`, fonts in `font/`, and audio in `sounds/`.

The shared storefront remains unactivated in `landing/landing-config.js` pending the shop review described in the [contribution guide](../../CONTRIBUTING.md).
