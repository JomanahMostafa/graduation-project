# Lumiere PMS — Landing Page

Production-style marketing home page for a hotel PMS, built with the Next.js App Router, Tailwind CSS, and Framer Motion. Content is loaded from `data/data.json` via a mock API at `/api/home`.

## Folder structure

```
graduation project/
├── app/
│   ├── api/
│   │   └── home/
│   │       └── route.js      # GET mock API (reads data/data.json)
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
│   └── home/
│       ├── CTA.jsx
│       ├── FeatureSections.jsx
│       ├── Features.jsx
│       ├── Footer.jsx
│       ├── Hero.jsx
│       ├── HomePage.jsx      # Client: fetch + loading/error states
│       ├── icons.jsx
│       ├── Navbar.jsx
│       └── Stats.jsx
├── data/
│   └── data.json             # Features, stats, hero, sections, etc.
├── public/
│   └── images/               # Optimized assets for next/image
├── images/                   # Original uploads (optional; copies live in public/)
├── package.json
├── tailwind.config.js
├── postcss.config.mjs
└── next.config.mjs
```

## Run locally

```bash
cd "d:\graduation project"
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a normal browser (Chrome, Edge, Firefox).

### If you see 404s for `layout.css`, `main-app.js`, or `app-pages-internals.js`

Those files are **Next.js dev chunks** under `/_next/…`. They 404 when the browser is out of sync with the dev server or the app was not opened through `next dev`.

1. Stop the dev server (Ctrl+C), then run a clean start:

   ```bash
   npm run dev:clean
   ```

   Or manually delete the `.next` folder, then `npm run dev`.

2. Hard refresh the page: **Ctrl+Shift+R** (or clear cache for localhost).

3. Make sure you only use **`http://localhost:3000`** (or the port shown in the terminal) while `npm run dev` is running. Do not open the project with **Live Server**, **Open File**, or a static server—those cannot serve `/_next/*`.

4. Close duplicate dev servers; only one process should use port 3000.

## Production build

```bash
npm run build
npm start
```

On Windows, if `npm run build` cannot find `next`, use:

```bash
.\node_modules\.bin\next.cmd build
```

## Assets

Section images are served from `public/images/` (`operations-pms.png`, `distribution-channel-manager.png`, `guest-experience.png`). Paths are defined in `data/data.json` under `featureSections`.
