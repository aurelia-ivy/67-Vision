# 67 Vision

**Live website:** [67-vision.vercel.app](https://67-vision.vercel.app)

67 Vision is a pixel-inspired vision board studio by Kyi's. Create a personal collage in your browser, decorate it, and download the finished board as a PNG. Banana Cat guides you through the studio.

## What you can create

- **Landscape** — six wide layouts for desktop-style vision boards.
- **Phone** — six vertical 9:16 layouts for phone-sized boards.
- **Journal** — six scrapbook-inspired collages with tilted photo prints, patterned tape, decorative labels, bows, and paper or cork textures.

Use the pagination controls on the layout selection page to switch categories. Each layout starts with at least six photo spaces.

## Studio workflow

1. Select **Start** on the landing page.
2. Complete the four-item checklist. The layout picker opens automatically. The checklist is skipped if you return to it during the same session.
3. Choose a layout and confirm its photo count.
4. Select a photo space to add an image from your device. Select it again to replace the photo.
5. Add stickers, sticky notes, or text. Choose a font and text color for messages, and use the color circles to change the board border or journal paper color.
6. Select an element to move it, resize it from the bottom-right handle, rotate it, flip it, or delete it with the × handle. Undo and redo are available in the toolbar.
7. Select **Save** to download a PNG. The print animation leads to a completion dialog where you can create another board or copy the website link.

You can save with empty photo spaces after confirming the warning. Sharing copies the website link only. It does not share the board or photos.

## Run locally

Install Node.js 18 or newer, then run

```sh
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The project uses built-in Node.js modules and does not require a dependency installation step.

## Build and test

```sh
npm run build
npm run preview
```

The static production site is written to `dist/`. Preview serves that build locally on port 5173 by default.

Run the automated tests with

```sh
node --test tests/*.test.js
```

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import the repository as a project in Vercel.
3. Choose the **Other** framework preset, use `npm run build` as the build command, and set the output directory to `dist`.
4. Deploy. The included `vercel.json` supplies the build and output settings.

Subsequent pushes to the connected production branch can trigger a new deployment.

## Privacy

Photos and edits stay in browser memory for the current session. Refreshing or closing the page discards the board. Download the PNG before leaving if you want to keep it.

The app has no backend, database, accounts, analytics, or persistent board storage. Photos are processed locally and are not uploaded by the app. The hosting provider may process ordinary website requests under its own policies.

## Project structure

- `src/main.js` — navigation, checklist, layout picker, and completion flow
- `src/layouts.js` — layout definitions and photo positions
- `src/table.js` — board editing, local photo handling, and PNG export
- `src/journal.js` — scrapbook previews, paper textures, decorations, and export drawing
- `src/landing.js` and `src/icons.js` — landing interactions and pixel icons
- `src/*.css` — responsive styling and animations
- `assets/image/` — Banana Cat and landing illustrations
- `assets/67-pixel.ttf` — bundled pixel typeface
- `scripts/` — development server, production build, and art/font generation scripts
- `tests/` — regression tests
