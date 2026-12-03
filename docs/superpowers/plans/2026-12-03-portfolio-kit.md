# Portfolio Kit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static browser editor where non-coders pick one of five profession templates, fill in forms with a live 3D preview, and download a ready-to-host portfolio zip.

**Architecture:** One Vite multi-page build with two entries: the editor (`index.html`) and the site renderer (`site/index.html`). The editor previews the real site in an iframe via `postMessage`; export reads the Vite manifest, injects content as inline JSON into the site HTML, and zips it with uploaded media. No backend.

**Tech Stack:** Vite, React 18, TypeScript strict, Tailwind CSS v4 (`@tailwindcss/vite`), three + @react-three/fiber v8 + @react-three/drei v9 (the React 18 compatible majors), Zod, Zustand, JSZip, idb-keyval, lucide-react, Vitest + React Testing Library + jsdom + fake-indexeddb, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-kit-design.md`

## Global Constraints

- Project root: `/Users/jay/team/src/ghub/collab/portfolio-kit`. Never modify `personal-portfolio-sachin`.
- License MIT; product name "Portfolio Kit".
- TypeScript `strict: true`; no `any`; no `dangerouslySetInnerHTML`; no lint suppressions without a justifying comment.
- Vite `base: './'`, `build.manifest: true`. All exported paths relative.
- URLs allowed only with schemes `http:`, `https:`, `mailto:`, `tel:`.
- Asset references have the form `asset:<id>`, id matches `^[a-z0-9]{8,32}$`.
- Upload limits: images downscaled to max edge 1600 px; PDF ≤ 5 MB; all assets ≤ 20 MB total.
- Sample content uses fictional people only. No real personal data anywhere.
- 3D canvas `aria-hidden`; fallback on `prefers-reduced-motion: reduce`, no WebGL, or scene error; `dpr={[1, 2]}`; lower quality under 768 px; pause off-screen.
- npm with committed `package-lock.json`. Each new dependency is listed in the spec's stack table or justified in its task.
- Conventional Commits. Each commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Nothing is pushed, and no GitHub repo is created, without the user's explicit go-ahead.

**Spec refinements decided in this plan** (consistent with the spec's intent):

- Uploaded files go under `media/` in the export (not `assets/`) so they never collide with Vite's `assets/` chunk folder.
- The exported HTML carries two inline JSON blocks: `#portfolio-content` (content unchanged, `asset:` refs kept) and `#portfolio-media` (`{ [id]: "media/<id>.<ext>" }`). The site resolves refs through the map. This keeps `content.json` and the inline content identical.
- The built site HTML lives at `site/index.html` and references `../assets/…`; export writes it as root `index.html` and rewrites `"../assets/` → `"./assets/`.

## Review Focus

1. Text containing `</script>` or `<!--` in any field → exported page still renders it as literal text and the page does not break (Task 8 test `injectIntoHtml escapes script-breaking sequences`).
2. Importing a random zip, malformed JSON, or a file with `schemaVersion` newer than supported → readable error, current work untouched (Task 9 tests).
3. IndexedDB unavailable (Safari private mode) or quota exceeded on upload → `UploadError` with code `storage-unavailable` / `quota` shown to the user, text content still autosaves (Task 6 tests).
4. Huge or unsupported image (e.g. 6000×4000 JPEG, HEIC) → downscaled to ≤1600 px, or `UploadError('unsupported')` (Task 6 tests).
5. Minimal content (name only, sections with zero items, empty links) → no empty section headings, no `href=""` links, no broken images (Task 4 test `Site hides empty sections and blank links`).

---

### Task 1: Scaffold the project

**Files:**

- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `eslint.config.js`, `.prettierrc.json`, `.gitignore`, `index.html`, `site/index.html`, `src/editor/main.tsx`, `src/site/main.tsx`, `src/styles.css`, `vitest.setup.ts`, `LICENSE`, `README.md`
- Test: `src/smoke.test.ts`

**Interfaces:**

- Produces: npm scripts `dev`, `build` (`tsc -b && vite build`), `preview`, `lint`, `format`, `format:check`, `typecheck` (`tsc -b --noEmit`), `test` (`vitest run`), `test:e2e` (`playwright test`). Vite inputs `{ editor: 'index.html', site: 'site/index.html' }`. Vitest env `jsdom`, setup file `vitest.setup.ts` importing `@testing-library/jest-dom/vitest` and `fake-indexeddb/auto`.

- [ ] **Step 1:** `git init` in the project root; the spec already exists under `docs/`.
- [ ] **Step 2:** Install runtime deps: `react@18 react-dom@18 three @react-three/fiber@8 @react-three/drei@9 zod zustand jszip idb-keyval lucide-react`. Dev deps: `vite @vitejs/plugin-react typescript @types/react@18 @types/react-dom@18 @types/three tailwindcss @tailwindcss/vite eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh prettier vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event fake-indexeddb @playwright/test`. (`fake-indexeddb` is needed because jsdom has no IndexedDB.)
- [ ] **Step 3:** Write config files per Interfaces. `LICENSE` is MIT, copyright line `Portfolio Kit contributors`. Both HTML entries render placeholder roots.
- [ ] **Step 4:** Write `src/smoke.test.ts` asserting `1 + 1 === 2` and run `npm test` → PASS.
- [ ] **Step 5:** Run `npm run lint && npm run typecheck && npm run build`. Expected: all succeed and `dist/.vite/manifest.json` has keys `index.html` and `site/index.html`.
- [ ] **Step 6:** Commit `chore: scaffold Vite React TypeScript project`.

### Task 2: Content schema and migrations

**Files:**

- Create: `src/content/schema.ts`, `src/content/migrate.ts`, `src/content/assetRef.ts`, `src/content/sections.ts`
- Test: `src/content/schema.test.ts`, `src/content/migrate.test.ts`, `src/content/assetRef.test.ts`

**Interfaces:**

- Produces (`schema.ts`): `TEMPLATE_IDS = ['developer','educator','healthcare','creative','business'] as const`; `type TemplateId`; `SECTION_TYPES = ['text','timeline','tags','cards','gallery','contact'] as const`; `type SectionType`; `CURRENT_SCHEMA_VERSION = 1`; `safeUrlSchema` (empty string allowed); `assetRefSchema`; `contentSchema`; types `Content`, `Profile`, `Theme` (`{ accent: string /* #rrggbb */; mode: 'light'|'dark' }`), `Link`, `Section` (discriminated union on `type`, every section has `id`, `title`, `visible`), `TimelineItem`, `CardItem`, `GalleryItem`. Shapes exactly as spec §6.2.
- Produces (`migrate.ts`): `parseContent(input: unknown): ParseResult` where `type ParseResult = { ok: true; content: Content } | { ok: false; errors: string[] }`. Errors are human-readable `"<path>: <message>"`. A `schemaVersion` greater than current yields the error `"This file was made with a newer version of Portfolio Kit."`.
- Produces (`assetRef.ts`): `type AssetRef = \`asset:${string}\``; `isAssetRef(value: unknown): value is AssetRef`; `assetIdOf(ref: AssetRef): string`; `collectAssetIds(content: Content): string[]` (unique, from profile.photo, profile.resume, card images, gallery images).
- Produces (`sections.ts`): `createId(): string` (12 chars `[a-z0-9]`, via `crypto.getRandomValues`); `createEmptySection(type: SectionType): Section` with a default title per type (`About`, `Experience`, `Skills`, `Projects`, `Gallery`, `Contact`).

- [ ] **Step 1: Write failing tests:**
  - `contentSchema accepts a full valid document` (fixture covering all six section types).
  - `safeUrlSchema rejects javascript:, data:, and vbscript: URLs` and `accepts https, mailto, tel, and empty string`.
  - `contentSchema rejects an unknown section type`.
  - `contentSchema rejects a malformed accent color` (`'red'`).
  - `parseContent returns readable path errors` (`profile.name` missing → errors contain `"profile.name"`).
  - `parseContent rejects newer schemaVersion with the newer-version message`.
  - `collectAssetIds returns unique ids from photo, resume, cards and gallery`.
  - `createEmptySection produces a section that passes the schema` for every `SECTION_TYPES` entry.
- [ ] **Step 2:** `npx vitest run src/content` → FAIL (modules missing).
- [ ] **Step 3:** Implement the interfaces above. `parseContent` runs a migration chain keyed by version (v1 is identity) then `contentSchema.safeParse`.
- [ ] **Step 4:** `npx vitest run src/content` → PASS.
- [ ] **Step 5:** Commit `feat: add content schema, migrations and asset refs`.

### Task 3: Template registry and starter content

**Files:**

- Create: `src/templates/types.ts`, `src/templates/registry.ts`, `src/templates/{developer,educator,healthcare,creative,business}/template.ts`
- Test: `src/templates/registry.test.ts`

**Interfaces:**

- Consumes: `Content`, `Theme`, `TemplateId` from Task 2.
- Produces (`types.ts`):
  ```ts
  interface SceneProps {
    accent: string;
    mode: Theme['mode'];
    quality: 'low' | 'high';
  }
  interface TemplateLayout {
    fontClass: string;
    headingClass: string;
    cardClass: string;
    heroAlign: 'left' | 'center';
  }
  interface TemplateDefinition {
    id: TemplateId;
    label: string;
    description: string;
    defaultTheme: Theme;
    starterContent: Content;
    layout: TemplateLayout;
    loadScene: () => Promise<{ default: React.ComponentType<SceneProps> }>;
  }
  ```
- Produces (`registry.ts`): `TEMPLATES: readonly TemplateDefinition[]` (order: developer, educator, healthcare, creative, business); `getTemplate(id: TemplateId): TemplateDefinition`.
- Starter section sets: Developer (About, Experience, Projects, Skills, Contact); Educator (About, Teaching, Education, Publications, Skills, Contact); Healthcare (About, Clinical Experience, Education & Certifications, Specialties, Contact); Creative (About, Selected Work [cards], Gallery, Clients [tags], Contact); Business (About, Experience, Case Studies [cards], Expertise [tags], Contact). Default themes: developer dark `#22d3ee`, educator light `#b45309`, healthcare light `#0d9488`, creative dark `#f472b6`, business light `#1d4ed8`.
- `loadScene` for each template points to `./Scene.tsx` in its folder; Task 5 creates those files. Until then each `Scene.tsx` is a component returning `null` so the build passes.

- [ ] **Step 1: Write failing tests:** `every template starterContent passes parseContent`; `template ids are unique and match TEMPLATE_IDS`; `starterContent.template equals its definition id`; `starter content contains no asset refs` (so samples work without uploads).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement the five definitions with fictional people (e.g. "Alex Rivera", "Dr. Priya Nair", "Sam Okafor", "Mina Park", "Jordan Hale").
- [ ] **Step 4:** Run → PASS. Commit `feat: add five profession templates with starter content`.

### Task 4: Site renderer (no 3D yet)

**Files:**

- Create: `src/site/Site.tsx`, `src/site/Hero.tsx`, `src/site/HeroFallback.tsx`, `src/site/sections/{TextSection,TimelineSection,TagsSection,CardsSection,GallerySection,ContactSection}.tsx`, `src/site/contentSource.ts`, `src/shared/messages.ts`, `src/site/themeVars.ts`
- Modify: `src/site/main.tsx`
- Test: `src/site/Site.test.tsx`, `src/site/contentSource.test.ts`

**Interfaces:**

- Consumes: Task 2 types, `getTemplate` from Task 3.
- Produces (`messages.ts`): `PREVIEW_UPDATE = 'portfolio-kit:update'`, `PREVIEW_READY = 'portfolio-kit:ready'`; `type PreviewUpdateMessage = { type: typeof PREVIEW_UPDATE; content: Content; assetUrls: Record<string, string> }`; `isPreviewUpdateMessage(data: unknown): data is PreviewUpdateMessage`.
- Produces (`contentSource.ts`): `readInlineContent(doc: Document): ParseResult | null` (reads `#portfolio-content`); `readInlineMedia(doc: Document): Record<string, string>` (reads `#portfolio-media`, `{}` if missing); `makeAssetResolver(map: Record<string, string>): (ref: string | undefined) => string | undefined`; `usePreviewContent(expectedOrigin: string): PreviewUpdateMessage | null` (ignores messages whose `event.origin !== expectedOrigin`, posts `PREVIEW_READY` to `window.parent` on mount).
- Produces (`Site.tsx`): `Site(props: { content: Content; resolveAsset: (ref: string | undefined) => string | undefined; heroSlot?: React.ReactNode })`. `heroSlot` lets Task 5 plug in the 3D layer.
- Produces (`themeVars.ts`): `themeToCssVars(theme: Theme): React.CSSProperties` setting `--accent`, `--bg`, `--fg`, `--muted`.
- `main.tsx`: if `?preview=1` use `usePreviewContent(window.location.origin)`; else read inline content; invalid inline content renders a plain error message, not a blank page.
- Text `body` fields split on blank lines into `<p>` elements. Hidden sections (`visible: false`) and sections with no items/body are not rendered. Links with empty `url` render as plain text. Navigation lists only rendered sections. Footer: `© <year> <name>`. Image alt text: gallery/card images use caption/title, the profile photo uses the person's name. No horizontal scroll at 360 px width (long words wrap with `break-words`).

- [ ] **Step 1: Write failing tests:**
  - `Site renders name, headline and every visible section title` (developer starter content).
  - `Site hides empty sections and blank links` (text section with empty body, tags with `[]`, link with `url: ''` → no heading, no `a[href=""]`).
  - `Site does not render hidden sections`.
  - `Site renders text body with blank lines as separate paragraphs`.
  - `Site renders user text containing <script> as literal text`.
  - `readInlineContent parses the JSON block and returns null when absent`.
  - `usePreviewContent ignores messages from other origins`.
  - `makeAssetResolver maps asset refs and passes through undefined for unknown ids`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** `npm run build`, then serve `dist/` and open `site/index.html` with a hand-made inline block to check it renders. Commit `feat: render portfolio site from content`.

### Task 5: 3D hero scenes with fallback

**Files:**

- Create: `src/site/hero3d/Hero3D.tsx`, `src/site/hero3d/heroMode.ts`, `src/site/hero3d/SceneErrorBoundary.tsx`, `src/site/hero3d/useInView.ts`
- Modify: `src/templates/*/Scene.tsx` (all five), `src/site/main.tsx` (pass `heroSlot`)
- Test: `src/site/hero3d/heroMode.test.ts`, `src/site/hero3d/Hero3D.test.tsx`

**Interfaces:**

- Consumes: `SceneProps`, `TemplateDefinition.loadScene` (Task 3); `HeroFallback` (Task 4).
- Produces: `chooseHeroMode(env: { reducedMotion: boolean; webgl: boolean }): 'scene' | 'fallback'`; `detectWebGL(): boolean`; `qualityFor(width: number): 'low' | 'high'` (`< 768` → `'low'`); `Hero3D(props: { templateId: TemplateId; theme: Theme })` — `React.lazy(getTemplate(id).loadScene)` inside `Suspense` (fallback `HeroFallback`) and `SceneErrorBoundary` (fallback `HeroFallback`); `<Canvas aria-hidden dpr={[1, 2]} frameloop={inView ? 'always' : 'never'}>`.
- Scenes (visuals per spec §6.3; geometry/materials are the builder's call; all colour from `accent`, `low` quality halves counts):
  - developer: ~24 wireframe icosahedra/tori drifting, group eases toward pointer.
  - educator: sphere of ~1500 points (`low`: 750) rotating slowly.
  - healthcare: double helix of two point strands + rungs, rotating on Y.
  - creative: icosahedron with vertex noise displacement (`MeshDistortMaterial` from drei) and glossy physical material.
  - business: 3D bar chart of ~8 boxes animating height from 0 with staggered easing, then idling.

- [ ] **Step 1: Write failing tests:** `chooseHeroMode returns fallback when reduced motion is on`; `chooseHeroMode returns fallback without WebGL`; `chooseHeroMode returns scene otherwise`; `qualityFor returns low below 768`; `Hero3D renders the fallback when WebGL is unavailable` (jsdom has no WebGL); `SceneErrorBoundary renders fallback when a scene throws`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement helpers, `Hero3D`, and five scenes. **Step 4:** Run → PASS.
- [ ] **Step 5:** `npm run build` and check that three.js is in a separate chunk (not in the site entry chunk) via `dist/.vite/manifest.json` `dynamicImports`. Visually check each scene in a browser with a hand-made inline block per template. Commit `feat: add 3D hero scenes with accessible fallbacks`.

### Task 6: Editor store and asset storage

**Files:**

- Create: `src/editor/store.ts`, `src/editor/assets/db.ts`, `src/editor/assets/image.ts`, `src/editor/assets/upload.ts`, `src/editor/assets/limits.ts`
- Test: `src/editor/store.test.ts`, `src/editor/assets/upload.test.ts`

**Interfaces:**

- Consumes: Task 2 types and helpers, `getTemplate` (Task 3).
- Produces (`limits.ts`): `MAX_IMAGE_EDGE = 1600`, `MAX_PDF_BYTES = 5 * 1024 * 1024`, `MAX_TOTAL_BYTES = 20 * 1024 * 1024`.
- Produces (`db.ts`, over `idb-keyval` with store `portfolio-kit-assets`): `putAsset(blob: Blob): Promise<string>`, `putAssetWithId(id: string, blob: Blob): Promise<void>`, `getAsset(id: string): Promise<Blob | undefined>`, `deleteAsset(id: string): Promise<void>`, `listAssets(): Promise<Array<{ id: string; size: number; type: string }>>`, `totalAssetBytes(): Promise<number>`, `clearAssets(): Promise<void>`.
- Produces (`image.ts`): `downscaleImage(file: Blob, maxEdge?: number): Promise<Blob>` (canvas, WebP with JPEG fallback, quality 0.85; returns the original if already within bounds); throws `UploadError('unsupported')` if the browser cannot decode it.
- Produces (`upload.ts`): `class UploadError extends Error { code: 'too-large' | 'unsupported' | 'quota' | 'storage-unavailable' }`; `addUpload(file: File, kind: 'image' | 'pdf'): Promise<AssetRef>`. PDF must be `application/pdf` and ≤ `MAX_PDF_BYTES`; total after insert must be ≤ `MAX_TOTAL_BYTES`; IndexedDB `QuotaExceededError` → `'quota'`; IndexedDB open failure → `'storage-unavailable'`. `image.ts` canvas work is injected as a parameter in tests (`addUpload(file, kind, { downscale })`).
- Produces (`store.ts`, Zustand + `persist` to `localStorage` key `portfolio-kit:content:v1`, rehydrate runs `parseContent` and falls back to developer starter content on failure):

  ```ts
  interface EditorState {
    content: Content;
    themeCustomized: boolean;
    lastSavedAt: number | null;
    setProfile(patch: Partial<Profile>): void;
    setTheme(patch: Partial<Theme>): void;
    switchTemplate(id: TemplateId): void;
    loadSample(id: TemplateId): void;
    addSection(type: SectionType): void;
    updateSection(id: string, section: Section): void;
    moveSection(id: string, dir: -1 | 1): void;
    toggleSection(id: string): void;
    removeSection(id: string): void;
    replaceContent(content: Content): void;
  }
  ```

  `setTheme` sets `themeCustomized = true`. `switchTemplate` changes `template` and, only if `!themeCustomized`, `theme`. `loadSample` replaces content and resets `themeCustomized`. `moveSection` at either end is a no-op.

- [ ] **Step 1: Write failing tests:**
  - `switchTemplate keeps content and applies default theme when not customized`; `switchTemplate keeps a customized theme`.
  - `moveSection reorders and is a no-op at the edges`; `toggleSection flips visible`; `addSection appends a schema-valid section`.
  - `rehydrate with corrupted storage falls back to starter content` (write `'{bad'` to the key, recreate store).
  - `addUpload rejects a 6 MB PDF with too-large`; `addUpload rejects when total would exceed 20 MB`; `addUpload maps QuotaExceededError to quota`; `addUpload maps an IndexedDB open failure to storage-unavailable`; `addUpload maps an undecodable image to unsupported`; `addUpload stores an image and returns an asset ref`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. Commit `feat: add editor store and browser asset storage`.

### Task 7: Editor UI and live preview

**Files:**

- Create: `src/editor/App.tsx`, `src/editor/panels/{TemplatePicker,ThemePanel,ProfilePanel,SectionList}.tsx`, `src/editor/sections/{TextEditor,TimelineEditor,TagsEditor,CardsEditor,GalleryEditor,ContactEditor}.tsx`, `src/editor/fields/{TextField,TextArea,ListField,UploadField}.tsx`, `src/editor/preview/PreviewFrame.tsx`, `src/editor/contrast.ts`
- Modify: `src/editor/main.tsx`
- Test: `src/editor/contrast.test.ts`, `src/editor/SectionList.test.tsx`, `src/editor/PreviewFrame.test.tsx`, `src/editor/App.test.tsx`

**Interfaces:**

- Consumes: store and `addUpload`/`UploadError` (Task 6), `TEMPLATES` (Task 3), message types (Task 4), `exportSite` (Task 8) and `readImportFile` (Task 9). Until Tasks 8–9 land, the Import/Download buttons are rendered disabled.
- Produces (`contrast.ts`): `contrastRatio(hexA: string, hexB: string): number`; `meetsAA(fg: string, bg: string): boolean` (≥ 4.5).
- `PreviewFrame`: iframe `src="site/index.html?preview=1"`, title `"Site preview"`; on `PREVIEW_READY` from the iframe's origin and on every content change (debounced 150 ms) it posts `PreviewUpdateMessage` with `targetOrigin = window.location.origin`; builds `assetUrls` with `URL.createObjectURL` for `collectAssetIds(content)` and revokes stale URLs. Desktop/Mobile toggle sets iframe width `100%` / `390px`.
- Layout per spec §6.5 sketch; narrow screens stack with a Preview toggle. Section cards: title input, visibility button (`aria-label="Hide <title>"`/`"Show <title>"`), `Move <title> up/down` buttons, remove (confirm). Upload errors show a message per `UploadError.code`. Header shows "Saved <relative time>" from `lastSavedAt`, plus a one-line note that work is saved only in this browser, with a link to download a backup. Theme panel shows a warning when `!meetsAA(accent, bg)`.
- "Load sample" and "Reset" ask `window.confirm` before replacing content (Reset also calls `clearAssets`).

- [ ] **Step 1: Write failing tests:** `contrastRatio of black on white is 21`; `meetsAA fails for #ffff00 on white`; `SectionList move buttons reorder sections`; `SectionList visibility button toggles and updates its label`; `editing the name field updates the store`; `PreviewFrame posts an update after receiving ready from the same origin`; `PreviewFrame ignores ready from another origin`; `upload error code too-large shows a readable message`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** `npm run dev`, open the editor in the browser pane: switch templates, edit fields, upload a photo, toggle mobile width; confirm the preview updates. Commit `feat: add browser editor with live preview`.

### Task 8: Export ("Download my site")

**Files:**

- Create: `src/editor/export/manifest.ts`, `src/editor/export/html.ts`, `src/editor/export/exportSite.ts`, `src/editor/export/slugify.ts`, `src/editor/export/readme.ts`
- Modify: `src/editor/App.tsx` (enable Download button)
- Test: `src/editor/export/manifest.test.ts`, `src/editor/export/html.test.ts`, `src/editor/export/exportSite.test.ts`

**Interfaces:**

- Consumes: `parseContent`, `collectAssetIds` (Task 2), `getAsset` (Task 6).
- Produces (`manifest.ts`): `type ViteManifest = Record<string, { file: string; css?: string[]; assets?: string[]; imports?: string[]; dynamicImports?: string[] }>`; `collectEntryFiles(manifest: ViteManifest, entryKey: string): string[]` — the entry's `file`, `css`, `assets`, recursively all `imports` and `dynamicImports`, deduped, cycle-safe.
- Produces (`html.ts`): `injectIntoHtml(html: string, data: { content: Content; media: Record<string, string>; title: string; description: string }): string` — sets `<title>`, `<meta name="description">`, `og:title`, `og:description`; appends `<script type="application/json" id="portfolio-content">` and `id="portfolio-media"` before `</head>`; JSON escapes `<` as `<`, `>` as `>`, `&` as `&`, U+2028/U+2029; attribute values HTML-escaped; rewrites `"../assets/` to `"./assets/`.
- Produces (`slugify.ts`): `slugify(name: string): string` — lowercase ASCII, hyphens, max 48 chars, `'portfolio'` if empty.
- Produces (`exportSite.ts`):

  ```ts
  interface ExportDeps {
    fetchText(path: string): Promise<string>;
    fetchBlob(path: string): Promise<Blob>;
    getAsset(id: string): Promise<Blob | undefined>;
  }
  type ExportResult = { ok: true; blob: Blob; fileName: string } | { ok: false; errors: string[] };
  function buildSiteZip(content: Content, deps: ExportDeps): Promise<ExportResult>;
  function exportSite(content: Content): Promise<ExportResult>; // real deps via fetch relative to document base; triggers download
  ```

  Zip layout: `index.html`, `assets/…` (from `collectEntryFiles(manifest, 'site/index.html')`), `media/<id>.<ext>` (ext from MIME: webp, jpg, png, pdf), `content.json` (pretty-printed), `README.txt`. File name `<slugify(name)>-portfolio.zip`. Description = first 160 chars of the first visible text section, else headline. Missing asset blob → `{ ok: false, errors: ['A file used on your site is missing: <id>. Re-upload it.'] }`. If the manifest fetch 404s (dev server) → `{ ok: false, errors: ['Download works on the published editor. Run "npm run build && npm run preview" locally.'] }`.

- [ ] **Step 1: Write failing tests:**
  - `collectEntryFiles follows imports and dynamicImports and dedupes` (fixture with a cycle).
  - `injectIntoHtml escapes script-breaking sequences` (name `</script><script>alert(1)</script>` and `<!--` → output contains exactly one closing `</script>` per injected block, and `JSON.parse` of the extracted block round-trips the original name).
  - `injectIntoHtml escapes the title and description attributes`.
  - `injectIntoHtml rewrites ../assets/ to ./assets/`.
  - `slugify handles accents, spaces and empty input`.
  - `buildSiteZip produces index.html, content.json, README.txt, entry files and media` (JSZip read-back).
  - `buildSiteZip reports a missing asset`; `buildSiteZip rejects invalid content with schema errors`; `buildSiteZip reports the dev-server message when the manifest is missing`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. Commit `feat: export portfolio as a static site zip`.

### Task 9: Import

**Files:**

- Create: `src/editor/import/readImportFile.ts`
- Modify: `src/editor/App.tsx` (enable Import button: file input accepting `.zip,.json`, `confirm` before replace, then `clearAssets`, `putAssetWithId` for each asset, `replaceContent`)
- Test: `src/editor/import/readImportFile.test.ts`

**Interfaces:**

- Consumes: `parseContent`, `collectAssetIds` (Task 2), `putAssetWithId`, `clearAssets` (Task 6).
- Produces: `readImportFile(file: File): Promise<ImportResult>`; `type ImportResult = { ok: true; content: Content; assets: Array<{ id: string; blob: Blob }> } | { ok: false; error: string }`. Zip: reads `content.json`, maps `media/<id>.<ext>` to ids, warns (still ok) if a referenced asset is missing by dropping that ref. JSON: content only. Errors: `"This zip doesn't contain a Portfolio Kit site (content.json is missing)."`, `"The file isn't valid JSON."`, or the joined `parseContent` errors. Nothing in the store is touched until the result is ok and the user confirms.

- [ ] **Step 1: Write failing tests:** `imports a zip produced by buildSiteZip round-trip` (content equal, asset blobs present); `imports a bare content.json`; `rejects a zip without content.json`; `rejects malformed JSON`; `rejects a newer schemaVersion with the newer-version message`; `drops refs to assets missing from the zip`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. Commit `feat: import a previously exported site`.

### Task 10: End-to-end test, CI and README

**Files:**

- Create: `playwright.config.ts`, `e2e/export.spec.ts`, `e2e/serveDir.ts`, `.github/workflows/deploy.yml`
- Modify: `README.md`

**Interfaces:**

- `playwright.config.ts`: Chromium only; `webServer` `npm run build && npm run preview -- --port 4173 --strictPort`; `baseURL` `http://localhost:4173`.
- `e2e/serveDir.ts`: `serveDir(dir: string): Promise<{ url: string; close(): Promise<void> }>` using `node:http` on port 0 (no new dependency).
- Workflow: on push to `main` and PRs — `npm ci`, `lint`, `format:check`, `typecheck`, `test`, `npx playwright install --with-deps chromium`, `test:e2e`, `build`; deploy to GitHub Pages (`actions/upload-pages-artifact`, `actions/deploy-pages`) on `main` only.

- [ ] **Step 1: Write the E2E test** `edit, download, and serve the exported site`: open `/`, choose the Healthcare template, set name to `Test Person E2E`, click "Download my site", save the download, unzip with JSZip into a temp dir, `serveDir`, open it, assert heading `Test Person E2E` visible and either `canvas` or `[data-testid="hero-fallback"]` present, and no console errors.
- [ ] **Step 2:** `npx playwright install chromium` then `npm run test:e2e` → PASS (fix forward if not).
- [ ] **Step 3:** Write README: what it is, how to use the hosted editor, how to publish the zip (Netlify Drop, GitHub Pages), how to re-import, developer commands, how to add a template, MIT license.
- [ ] **Step 4:** Full verification: `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build && npm run test:e2e`. Report real output.
- [ ] **Step 5:** Commit `test: add export journey E2E, CI workflow and README`. Do not push; ask the user before creating the GitHub repo.
