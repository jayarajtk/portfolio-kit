# Portfolio Kit — Design

Date: 2026-12-03
Status: Approved 2026-12-03 (name: Portfolio Kit, license: MIT)

## 1. Intent

The existing project (`personal-portfolio-sachin`) is a single-person portfolio: content lives in a JavaScript
file, section names are specific to one career, and sections are switched on and off by commenting out imports.
Nobody but a developer can reuse it.

Portfolio Kit is a new, separate project that lets **anyone, including people who never touch code**, build and
publish a portfolio website from a browser:

1. Open the hosted editor.
2. Pick a profession template, fill in forms, watch a live preview with a 3D hero.
3. Click **Download my site** and get a zip that runs on any static host (Netlify Drop, GitHub Pages, etc.).

The old repository is inspiration only and is not modified.

## 2. Goals, non-goals, anti-goals

**Goals**

- A browser editor usable without any coding knowledge.
- Five profession templates: Developer, Educator / Academic, Healthcare, Creative / Designer,
  Business / Consultant.
- Every template has a visual 3D hero component.
- One flat content file (`content.json`) per person, built from six reusable section types.
- Zero backend: no accounts, no servers, no running costs.
- Exported site is self-contained and does not depend on the editor's host.
- Work in progress survives a page reload (autosave in the browser).
- Re-editing later: import a previously exported zip back into the editor.

**Non-goals (v1)**

- User accounts, cloud storage, or multi-user hosting (possible later upgrade, see §9).
- Contact-form submission (needs a backend). The contact section shows `mailto:`/`tel:`/social links.
- Rich-text editing. Text fields are plain text; blank lines become paragraphs.
- Blog, analytics, i18n, custom-domain management.
- Free-form drag-and-drop page building. Sections are reordered with up/down buttons.

**Anti-goals (failure even if it technically works)**

- Any step that requires editing code, JSON, or a terminal to produce a site.
- 3D that makes text hard to read, blocks first paint, or makes phones stutter.
- An exported site that breaks when the editor host goes away or moves.
- Losing someone's work on reload without warning.

## 3. Constraints

- Static hosting only, for both the editor and exported sites.
- Must work under a sub-path (e.g. `https://user.github.io/my-site/`), so all asset URLs are relative.
- Browser storage limits: `localStorage` is ~5 MB, so binary uploads must not go there.
- Follows the user's standards: React + TypeScript `strict`, ESLint flat config, Prettier, Zod at
  boundaries, Zustand for shared client state, Vitest + React Testing Library, Playwright for the critical
  journey, no `any`.
- No real personal data in the repo. Template sample content uses fictional people.

## 4. Approaches considered

| Approach                                          | Summary                                          | Trade-off                                                                                       |
| ------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| **A. Static editor + downloadable site (chosen)** | Hosted editor, autosave in browser, export a zip | Simplest, no infra. Publishing and updates are a manual upload step.                            |
| B. Git-based CMS (Decap / Sveltia) per fork       | Edits commit to the person's repo, auto-redeploy | Needs GitHub account, one-time setup, OAuth proxy. Generic forms, no 3D live preview.           |
| C. Hosted multi-user app (Supabase / Firebase)    | Sign up, edit, publish at `site/u/name`          | Best UX, but a real backend: auth, DB, storage, abuse handling, costs. Several times the build. |

The user picked **A**. Because all content is one versioned JSON file, moving to C later is an upgrade, not a
rewrite.

## 5. Decisions made with the user

- Audience: non-coders. A browser editor is required.
- Approach A.
- Templates: the five listed in §2.
- Content model: one flat `content.json`, six generic section types (§6.2).
- New project lives at `../portfolio-kit`, a sibling of the old repo.
- Product name: Portfolio Kit. License: MIT.

## 6. Design

### 6.1 Stack

| Concern       | Choice                                             | Reason                                                                 |
| ------------- | -------------------------------------------------- | ---------------------------------------------------------------------- |
| Build         | Vite, npm with lock file                           | CRA is deprecated; Vite supports multi-page builds needed for export.  |
| UI            | React 18 + TypeScript (`strict`)                   | User standard.                                                         |
| Styling       | Tailwind CSS                                       | Used in the old project; fast theming via CSS variables.               |
| 3D            | `three`, `@react-three/fiber`, `@react-three/drei` | Declarative 3D in React; standard ecosystem.                           |
| Validation    | Zod                                                | Content schema, import validation, inferred TS types.                  |
| Editor state  | Zustand                                            | Shared client state between forms and preview; user standard.          |
| Zip           | JSZip                                              | Export and import of the site zip; no built-in browser zip API.        |
| Asset storage | `idb-keyval` (IndexedDB)                           | Images/PDFs exceed `localStorage` limits; tiny wrapper over IndexedDB. |
| Icons         | `lucide-react`                                     | Used in the old project.                                               |
| Tests         | Vitest, React Testing Library, Playwright          | User standard.                                                         |

### 6.2 Content model (`content.json`)

```jsonc
{
  "schemaVersion": 1,
  "template": "developer", // developer | educator | healthcare | creative | business
  "theme": { "accent": "#6366f1", "mode": "dark" }, // mode: light | dark
  "profile": {
    "name": "",
    "headline": "",
    "location": "",
    "email": "",
    "phone": "",
    "photo": "asset:abc123", // optional asset reference
    "resume": "asset:def456", // optional, PDF
    "links": [{ "label": "LinkedIn", "url": "https://…" }],
  },
  "sections": [
    { "id": "s1", "type": "text", "title": "About", "visible": true, "body": "…" },
    {
      "id": "s2",
      "type": "timeline",
      "title": "Experience",
      "visible": true,
      "items": [{ "title": "", "subtitle": "", "period": "", "details": ["…"] }],
    },
    { "id": "s3", "type": "tags", "title": "Skills", "visible": true, "items": ["…"] },
    {
      "id": "s4",
      "type": "cards",
      "title": "Projects",
      "visible": true,
      "items": [{ "title": "", "subtitle": "", "description": "", "url": "", "image": "asset:…" }],
    },
    {
      "id": "s5",
      "type": "gallery",
      "title": "Gallery",
      "visible": true,
      "items": [{ "image": "asset:…", "caption": "" }],
    },
    { "id": "s6", "type": "contact", "title": "Contact", "visible": true, "body": "" },
  ],
}
```

Rules:

- `sections` order is display order. `visible: false` hides without deleting.
- Section `type` is a Zod discriminated union. Unknown types fail validation on import.
- `schemaVersion` drives a migration function chain so future versions can open old files.
- Asset references use the form `asset:<id>`. In the editor they resolve to IndexedDB blobs; in an exported
  site they resolve to `assets/<id>.<ext>`.
- URLs are restricted to `http:`, `https:`, `mailto:`, `tel:`. Anything else (e.g. `javascript:`) is rejected
  by the schema and never rendered as a link.
- All text renders as React text nodes (auto-escaped). No `dangerouslySetInnerHTML`.

### 6.3 Templates

A template is a TypeScript module, not data, with:

- `id`, `label`, `description`
- default `theme`
- `starterContent`: fictional sample content with a section set suited to the profession
  (e.g. Educator: About, Teaching, Education, Publications, Skills, Contact)
- `Hero3D`: the lazily loaded 3D scene component
- `layout`: small style choices (fonts, section spacing, card style) applied via CSS variables and class maps

Every template renders the same six section components, so section types never multiply per profession.

| Template              | Look                    | 3D hero                                              |
| --------------------- | ----------------------- | ---------------------------------------------------- |
| Developer             | Dark, monospace accents | Floating wireframe shapes drifting toward the cursor |
| Educator / Academic   | Light, editorial        | Slowly turning globe of points                       |
| Healthcare            | Clean, calm             | Rotating DNA double helix                            |
| Creative / Designer   | Bold, image-first       | Glossy morphing blob                                 |
| Business / Consultant | Navy, structured        | 3D bar chart rising into place                       |

Switching template in the editor keeps the person's content and only changes `template` and (if the person
has not customized it) `theme`. "Start from sample" is a separate, confirmed action that replaces content.

### 6.4 3D behavior

- The 3D scene is decorative: canvas is `aria-hidden`, the hero's text sits in normal DOM above it.
- Scenes are lazy-loaded (`React.lazy`) so the page's text paints first; three.js lives in its own chunk.
- Fallback to a static CSS gradient when: `prefers-reduced-motion: reduce`, WebGL is unavailable, or the
  scene throws (error boundary).
- Device pixel ratio capped (`dpr={[1, 2]}`), lower particle/geometry counts under 768 px width, rendering
  paused when the hero is off-screen.
- Scenes read the theme accent color so they match the person's palette.

### 6.5 Application structure

Two entry points from one Vite build:

- **Editor** (`index.html`): the forms panel and a preview iframe.
- **Site** (`site/index.html`): the published portfolio renderer. It reads content from an inline
  `<script type="application/json" id="portfolio-content">` block.

```
┌──────────────┬──────────────────────────────────┐
│ Template ▾   │                                  │
│ Theme        │   preview iframe (site entry)    │
│ Profile      │   [Desktop | Mobile] width toggle │
│ ▸ About   👁 ↕│                                  │
│ ▸ Experience │                                  │
│ + Add section│                                  │
│ [Import] [Download site] [Reset]                │
└──────────────┴──────────────────────────────────┘
```

- The preview iframe loads `site/index.html?preview=1`. In preview mode the site listens for `postMessage`
  updates from the editor (same-origin check enforced) instead of reading inline JSON. This gives exact
  fidelity with the exported site and lets the editor show a mobile width.
- Editor state: a Zustand store holding the `Content` object, with `persist` middleware to `localStorage`
  (text only, small). Writes are debounced.
- Uploaded files: stored as Blobs in IndexedDB keyed by a random id. Images are downscaled in the browser via
  `<canvas>` (max 1600 px, WebP/JPEG) before storing. Size caps: 5 MB per PDF, 20 MB total; the editor shows
  remaining space.
- On narrow screens the editor stacks: forms, then a "Preview" toggle.
- Assets in preview (builder call): the editor creates object URLs for IndexedDB blobs and sends an
  `asset id → object URL` map alongside content in the `postMessage`; the site resolves `asset:` refs through it.
- Theme on template switch (builder call): the store keeps a `themeCustomized` flag (editor-only, not
  exported) set when the person changes the accent or mode; switching template applies the new default theme
  only while the flag is false.
- Export needs build output (builder call): it reads the Vite manifest, so it works on the built editor
  (`vite build` + `vite preview`, or the deployed site), not on the dev server. In dev the button explains this.
  The E2E test runs against `vite preview`.

### 6.6 Export ("Download my site")

1. Validate content with Zod. If invalid, show which fields to fix and stop.
2. Fetch the Vite build manifest (`.vite/manifest.json`, emitted with `build.manifest: true`) and collect every
   file belonging to the site entry, including its dynamic imports (3D chunks) and CSS.
3. Fetch `site/index.html`, inject: `<title>`, meta description, Open Graph tags, and the inline content JSON
   (with `<` escaped to prevent breaking out of the script tag). Asset references are rewritten to
   `assets/<id>.<ext>`.
4. Add each referenced asset Blob from IndexedDB under `assets/`.
5. Add `content.json` (with `asset:` references kept) and a short `README.txt` explaining how to publish
   (Netlify Drop, GitHub Pages) and how to re-import.
6. Zip with JSZip and trigger a download named `<slugified-name>-portfolio.zip`.

All paths in the exported site are relative, so it works at a domain root or under a sub-path.

Known limitation: opening the exported `index.html` directly from disk (`file://`) will not run module
scripts in most browsers. The README tells people to upload it to a host. (Local preview is what the editor
is for.)

### 6.7 Import

- Accepts the exported `.zip` (restores `content.json` and assets) or a bare `content.json`.
- Validates and migrates with Zod; shows a readable error on failure and leaves current work untouched.
- Asks for confirmation before replacing current work.

### 6.8 Hosting the editor

- GitHub Pages via a GitHub Actions workflow (build, test, deploy). `base: './'` in Vite.
- Creating the GitHub repository, pushing, and enabling Pages are outward-facing and happen only with the
  user's explicit go-ahead.

### 6.9 Accessibility

- All form fields labeled; section reorder via buttons with accessible names (not drag-only).
- Keyboard reachable editor; visible focus states.
- Editor warns when the chosen accent color fails WCAG AA contrast against the theme background.
- Images in the site require alt text (falls back to caption, then to the person's name for the photo).

### 6.10 Testing

- **Unit (Vitest):** schema validation (valid, invalid, `javascript:` URLs, unknown section types), migrations,
  manifest file collection, HTML injection escaping, asset reference rewriting, slugify, contrast check.
- **Component (RTL):** section editors add/edit/reorder/hide; template switch keeps content; import error path.
- **E2E (Playwright, one journey):** open editor → pick template → edit name → download zip → unzip →
  serve the unzipped folder → page shows the edited name and the 3D canvas or its fallback.
- Target ≥ 80% line coverage on new non-3D code. 3D scenes are tested for fallback selection only.

## 7. Risks

| Risk                                          | Mitigation                                                                         |
| --------------------------------------------- | ---------------------------------------------------------------------------------- |
| Large three.js bundle slows sites             | Separate lazy chunk, text-first render, only the active template's scene is loaded |
| Browser storage cleared → lost work           | Autosave + visible "Last saved" status + prompt to export a backup zip             |
| Exported site's look drifts from preview      | Preview and export use the same site entry                                         |
| Manifest format change in a future Vite major | Covered by the manifest unit test; Vite version pinned in lock file                |

## 8. Left to the builder

- Exact visual styling, fonts, and color values per template.
- Exact geometry, materials, and animation curves of each 3D scene (within §6.4 rules).
- Fictional sample content per template.
- Folder layout inside `src/` (feature-first preferred).

## 9. Future upgrade path (not in scope)

Approach C (accounts + hosted publishing) can reuse the schema, templates, section components and site
renderer unchanged; only storage and publishing change.
