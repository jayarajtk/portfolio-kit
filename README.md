# Portfolio Kit

Build a portfolio website in your browser and publish it anywhere. No code, no account, no server.

1. Open the editor.
2. Pick a template, fill in the forms, and watch the live preview, 3D hero included.
3. Click **Download my site** and upload the folder to any free static host.

## Looks

Pick a group, then one of its looks. Each look has its own colours, fonts and 3D hero, and switching looks
keeps everything you've typed. **Other** is for anyone whose work doesn't fit the five professions.

| Group                 | Looks (3D hero)                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| Developer             | Wireframe (floating wireframe shapes) · Terminal (grid of glowing cubes) · Minimal (turning torus knot) |
| Educator / Academic   | Globe (globe of points) · Chalkboard (orbiting rings) · Classic (molecule chain)                        |
| Healthcare            | Helix (DNA double helix) · Soft (heartbeat line) · Clinical (molecule cluster)                          |
| Creative / Designer   | Blob (glossy morphing blob) · Gallery (floating picture frames) · Neon (glowing rings)                  |
| Business / Consultant | Bars (rising bar chart) · Executive (rising line graph) · Clean (isometric blocks)                      |
| Other                 | Minimal (floating dots) · Bold (rolling wave) · Starfield (drifting stars)                              |

Every look uses the same six section types, so you can rename, reorder, hide or add sections freely:
**Text**, **Timeline**, **Tags**, **Cards**, **Gallery** and **Contact**.

The 3D scene is decorative. Visitors who prefer reduced motion, or whose browser has no WebGL, see a static
background instead, and the page text always loads first.

## Publishing your site

The download is a zip containing a complete website (`index.html`, `assets/`, your `media/`, and
`content.json`). Unzip it, then:

- **Netlify Drop:** drag the unzipped folder onto <https://app.netlify.com/drop>.
- **GitHub Pages:** upload the files to a repository and enable Pages in its settings.
- **Any static host:** upload the folder as-is. It works at a domain root or under a sub-path.

Double-clicking `index.html` on your computer shows a blank page in most browsers. The site needs to be
served by a web host.

## Editing later

Your work autosaves in the browser you used, and only there. To keep a backup or move to another
computer, download your site and later use **Import** with that zip (or its `content.json`).

## Content format

Everything you type is stored in one flat JSON document, validated with a schema
([`src/content/schema.ts`](src/content/schema.ts)):

```jsonc
{
  "schemaVersion": 1,
  "template": "healthcare",
  "theme": { "accent": "#0f766e", "mode": "light" },
  "profile": {
    "name": "…",
    "headline": "…",
    "links": [{ "label": "LinkedIn", "url": "https://…" }],
  },
  "sections": [
    { "id": "…", "type": "timeline", "title": "Experience", "visible": true, "items": [] },
  ],
}
```

Uploaded files are referenced as `asset:<id>` and stored in the browser's IndexedDB until you download.
Images are resized to at most 1600 px; PDFs can be up to 5 MB, with a 20 MB total.

## Development

Requires Node.js 22.

```bash
npm install
npm run dev          # editor at http://localhost:5173
npm test             # unit and component tests (Vitest)
npm run test:e2e     # build, then edit → download → serve the zip in Chromium (Playwright)
npm run lint && npm run format:check && npm run typecheck
npm run build        # static editor in dist/
```

**Download my site** reads the build manifest, so it works on the built editor (`npm run build && npm run
preview`) and on the deployed site, not on the dev server.

### How it fits together

- `index.html` → `src/editor/`: the editor (forms, Zustand store, uploads, export and import).
- `site/index.html` → `src/site/`: the portfolio renderer. The editor shows it in a preview iframe, and the
  export ships it with your content inlined as JSON.
- `src/templates/`: looks (`looks/`), their groups and shared samples (`groups.ts`, `samples/`), and reusable 3D
  scenes (`scenes/`). The five original looks live in `developer/`, `educator/`, `healthcare/`, `creative/` and
  `business/`.
- `src/content/`: the schema, migrations and asset references shared by both.

### Adding a look

1. Add the id (for example `creative-paper`) to `TEMPLATE_IDS` in `src/content/schema.ts`.
2. Create `src/templates/looks/<id>.ts` with `defineLook({ id, group, label, description, defaultTheme, layout,
palette?, loadScene })`. Looks in a group share the group's sample from `src/templates/samples/`.
3. Create `src/templates/looks/<id>.scene.tsx`. It can reuse a component from `src/templates/scenes/` with its
   own settings.
4. Register it in `src/templates/registry.ts`. The registry tests check its sample, its colours' readability
   and that its scene loads.

### Deploying the editor

`.github/workflows/deploy.yml` runs every check on pull requests and deploys `dist/` to GitHub Pages on pushes
to `main`. Enable Pages with "GitHub Actions" as the source in the repository settings.

## License

[MIT](LICENSE)
