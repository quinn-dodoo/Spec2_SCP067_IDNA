# RESELF

RESELF is an interactive browser experience about how the things we choose can become part of our identity. Visitors select five items to continue to a generative network of circles and veins, then explore or save the result.

## Explore RESELF

The experience has three pages:

1. **Reception (`index.html`)** — Read the receptionist’s welcome, then click and drag five items from the moving shelves into the purse. After the fifth item, choose **Yes** to create your identity or **No** to start over.
2. **Generated Area (`mainpage.html`)** — A network of circles and animated veins grows after you submit your choices. Move the pointer around the network to push the veins away and grow new circles along its path. Hover over a circle to enlarge it, click a circle to remove it, or click an empty place in the network to add a connected circle. Choose **Generate again** or press **G** for a fresh arrangement. Press **Space** to restart the artwork.
3. **Identity Gallery (`gallery.html`)** — Save your artwork from the Generated Area by choosing **Save to gallery** and entering a name. In the gallery, move the new card and click to place it. Drag empty space to pan, scroll to zoom, and click a card to preview it. Double-click a card to add ten connected copies at random positions and sizes.

On the Generated Area, **Add your identity** opens an optional camera flow. Start the camera, capture your face, and choose **Replace all circles** to use the portrait throughout the network. Camera access is requested only when you start it. Face detection and cropping happen in the browser; the photo is not uploaded. MediaPipe may send usage metrics.

The **About** button explains the experience and its controls. The menu provides page navigation and a **Sound on/Sound off** toggle. Audio may wait for a visitor interaction if the browser blocks autoplay.

## Run locally

Serve the project over HTTP instead of opening the HTML files directly. From the project directory, run:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). You can also open the folder in Visual Studio Code and use the Live Server extension.

The pages use local images, fonts, and sound files. An internet connection is needed for p5.js, the Adobe font stylesheet, and the optional MediaPipe face tracking resources. Camera access works on `localhost` or a secure HTTPS site, subject to browser permission.

## Shared gallery setup

The Identity Gallery uses Supabase so visitors can see identities saved by other visitors. To enable it:

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase-setup.sql`](supabase-setup.sql).
3. Copy the Project URL and publishable key from **Project Settings → API Keys** into `supabase-config.js`.
4. Deploy the updated site to GitHub Pages.

The publishable key is intended for browser use. Never put a Supabase secret or service-role key in this site. The SQL policies allow public gallery reads, public inserts, and uploads to the gallery bucket. New identities become visible to everyone after the save completes.

Gallery card positions and camera view remain local to each browser. Supabase stores shared names and artwork. Existing browser-only saves stay in that browser unless saved again after the shared gallery is configured.

## Project structure

```text
├── index.html             # Reception page
├── mainpage.html          # Generated identity page
├── gallery.html           # Identity Gallery
├── reception.js           # Reception interactions and animation
├── sketch.js              # Generative network, controls, and save flow
├── gallery.js             # Gallery cards, connections, pan, and zoom
├── identity-storage.js    # IndexedDB storage for artwork images
├── shared-gallery.js      # Supabase shared gallery integration
├── supabase-config.js     # Supabase Project URL and publishable key
├── supabase-setup.sql     # Shared gallery table, bucket, and RLS policies
├── user-face.js           # Optional camera and face capture
├── ui-sounds.js           # Shared interface sounds
├── css/                   # Page and dialog styles
├── assets/                # Artwork, page backgrounds, and interface images
├── font/                  # Local typefaces
└── sounds/                # Music and sound effects
```

Keep these folders together when serving the site so its media files can load.

## Credits

- **Project:** SCP-067
- **Student:** Phan Bao Nhu Minh — s4112912
- **Group members:** Tran Thanh Tam, Nguyen Thanh Hoai Anh, Nguyen Hoang Quynh Anh, Dang Tri Nhan
- **Course:** COMM2754 — Digital Media Specialisation 1, RMIT University Vietnam
- **Libraries and tools:** [p5.js](https://p5js.org/), [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker)
- **Fonts:** Adobe Fonts and local project typefaces

## License

This project is licensed under the [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.en.html).
