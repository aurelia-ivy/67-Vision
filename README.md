# Pixelboard Studio

A browser-only vision board editor built with HTML, CSS, and JavaScript. No backend, database, accounts, or third-party runtime services are required.

## Run locally

Requires Node.js 18 or newer.

```sh
npm run dev
```

Open http://localhost:5173. No dependency installation is needed.

## Build

```sh
npm run build
npm run preview
```

The production site is written to `dist/`.

## Deploy to Vercel

Import the GitHub repository into Vercel. Use the Other framework preset, `npm run build` as the build command, and `dist` as the output directory. The included `vercel.json` supplies these settings.

## Editor

- Choose from six layouts and change the frame color or aspect ratio.
- Select a tile to replace its artwork with a local image or restore the starter art.
- Add pixel stickers, text, and notes. Drag elements to move them, or select one to edit its size and content.
- Rename, undo, redo, reset, and export a high-resolution PNG.
- The current board is saved in the browser's local storage. Uploaded images are resized before saving. Storage is device- and browser-specific, and clearing browser data removes the saved board.

## Project files

- `src/` contains the editor, styles, and icons.
- `assets/image/` contains the transparent Banana Cat sprite and original starter illustrations.
- `scripts/create-art.mjs` regenerates the starter illustrations.
- `scripts/build.mjs` creates the static deployment.

The Banana Cat sprite was extracted and cleaned from the supplied reference image after the built-in image generation service was unavailable.
