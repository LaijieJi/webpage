# webpage

My personal site: a small house you walk around. Each thing in it opens a page - the shelf, the desk, the map, the notebook.

## Stack

- **Vue 3** - UI, using the Composition API and SFCs.
- **Vite** - dev server and build tool.
- **Vue Router** - every page (me, projects, journal, shelf, photographs and their posts) opens as a panel over the house.
- **vite-ssg** - every route is prerendered to static HTML at build time, so each page's text is there before the house loads.
- **Three.js** - the house (`src/house/`): pixel-art sprites drawn in code, standing in lit 3D rooms. Phones get a lighter version; without WebGL the rooms are drawn flat, with the same things to click.
- **unplugin-vue-markdown** - posts live as `.md` files in `src/posts/` and `src/photography/`, compiled to Vue components at build time.
- **Plain CSS** - no framework.

## Run

```bash
npm install
npm run dev      # local dev
npm test         # unit tests (vitest)
npm run check    # production build, then checks every prerendered page
npm run preview  # preview the build
```

Walk with WASD or the arrows (or tap where to go), E to open, I for the bag, M for the index.

The light in the house follows the real sun and moon over Valencia. Preview another moment with `?t=19:30` (another time today) or `?at=2026-10-26T21:00Z` (any date, e.g. a full moon).
