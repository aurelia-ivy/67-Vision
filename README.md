# 67 Vision

A browser-only vision board studio built with HTML, CSS, and JavaScript. The app has no backend, database, accounts, or analytics.

## Run locally

Requires Node.js 18 or newer.

```sh
npm run dev
```

Open http://localhost:5173.

## Build and deploy

```sh
npm run build
npm run preview
```

The production site is written to `dist/`. Import the GitHub repository into Vercel using the Other framework preset, `npm run build` as the build command, and `dist` as the output directory. The included `vercel.json` supplies these settings.

## Studio flow

- Start from the landing page and complete the four-item preparation checklist.
- Choose one of six layouts and confirm the required photo count.
- Add photos to the table, adjust the frame color, and add movable stickers, notes, or text.
- Save a PNG to the device. A print animation leads to the completion dialog.
- Create another board or copy the website link to share. Sharing does not include the board.

Photos and edits stay in browser memory for the current session. Refreshing or closing the page discards them. The app does not upload photos, persist boards, or track personal data. The hosting provider may process ordinary website requests under its own policies.

## Project files

- `src/` contains the interface, editor, layouts, styles, and icons.
- `assets/image/` contains the transparent Banana Cat sprite and landing illustrations.
- `assets/67-pixel.ttf` is the bundled pixel typeface.
- `scripts/create-art.mjs` regenerates the starter illustrations.
- `scripts/create-landing-art.py` regenerates the landing art using Pillow.
- `scripts/create-pixel-font.py` regenerates the font using fontTools.
- `scripts/build.mjs` creates the static deployment.
