# Portfolio Kit

Build a portfolio website in your browser and publish it anywhere. No code, no account, no server.

1. Open the editor.
2. Pick a template, fill in the forms, and watch the live preview, 3D hero included.
3. Click **Download my site** and upload the folder to any free static host.

## Templates

| Template              | Look                    | 3D hero                                                |
| --------------------- | ----------------------- | ------------------------------------------------------ |
| Developer             | Dark, monospace accents | Floating wireframe shapes that drift toward the cursor |
| Educator / Academic   | Light, editorial        | Slowly turning globe of points                         |
| Healthcare            | Clean, calm             | Rotating DNA double helix                              |
| Creative / Designer   | Bold, image-first       | Glossy morphing blob                                   |
| Business / Consultant | Navy, structured        | 3D bar chart rising into place                         |

Every template uses the same six section types, so you can rename, reorder, hide or add sections freely:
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
- `src/templates/<id>/`: one folder per template, holding its starter content, layout classes and 3D `Scene.tsx`.
- `src/content/`: the schema, migrations and asset references shared by both.

### Adding a template

1. Add the id to `TEMPLATE_IDS` in `src/content/schema.ts`.
2. Create `src/templates/<id>/template.ts` (a `TemplateDefinition`) and `Scene.tsx` (a react-three-fiber scene
   taking `SceneProps`).
3. Register it in `src/templates/registry.ts`. The registry tests check that its sample content is valid
   and its colours are readable.

### Deploying the editor

`.github/workflows/deploy.yml` runs every check on pull requests and deploys `dist/` to GitHub Pages on pushes
to `main`. Enable Pages with "GitHub Actions" as the source in the repository settings.

## License

[MIT](LICENSE)
