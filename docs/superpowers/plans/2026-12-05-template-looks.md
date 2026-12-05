# Template Looks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each profession three looks and add an **Other** group of three freestyle looks (18 looks, 13 new), each with its own colours, fonts and 3D hero.

**Architecture:** A look is still one `TemplateDefinition` addressed by the content's `template` id; definitions gain a `group` and optional palette overrides. Looks in a group share the group's sample content. New 3D heroes come from a small set of reusable, configurable scene components. The editor picker becomes group tabs plus a grid of that group's looks.

**Tech Stack:** Existing stack only (React 18, TypeScript strict, Tailwind v4, three 0.182 + @react-three/fiber 8 + drei 9, Zod 4, Zustand 5, Vitest + RTL, Playwright). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-template-looks-design.md` (builds on `2026-12-03-portfolio-kit-design.md`)

## Global Constraints

- `schemaVersion` stays `1`. The five existing ids `developer`, `educator`, `healthcare`, `creative`, `business` keep their meaning, look and sample content.
- New ids, exactly: `developer-terminal`, `developer-minimal`, `educator-chalkboard`, `educator-classic`, `healthcare-soft`, `healthcare-clinical`, `creative-gallery`, `creative-neon`, `business-executive`, `business-clean`, `other-minimal`, `other-bold`, `other-starfield`.
- Groups, in this order: `developer`, `educator`, `healthcare`, `creative`, `business`, `other`. Group labels: Developer, Educator / Academic, Healthcare, Creative / Designer, Business / Consultant, Other.
- Look labels for the existing five: Wireframe, Globe, Helix, Blob, Bars.
- System font stacks only (`font-sans`, `font-serif`, `font-mono`); no web fonts.
- Every look's default accent has contrast ≥ 4.5:1 against its own background (look palette or base palette).
- 3D rules unchanged: lazy-loaded per look, canvas `aria-hidden`, fallback on reduced motion / no WebGL / error, `quality: 'low'` halves counts, paused off-screen. Scene colours come from `accent` (plus palette, where named below).
- No real personal data; sample people are fictional. Other's sample person: "Riley Morgan".
- Conventional Commits ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Nothing is pushed without the user's go-ahead.

## Review Focus

1. Content saved or exported with one of the five old ids still loads, renders and exports unchanged (Task 1 test `old template ids still parse and keep their look`).
2. A look whose palette override exists for one mode, switched by the person to the other mode, falls back to the base palette for that mode and the readability warning uses whatever palette is actually shown (Task 2 tests).
3. The picker opens on the group of the currently selected look, not always on Developer, including after an import or reload (Task 4 test `opens on the current look's group`).
4. Switching look inside the same group after editing keeps the person's content and a customised accent (Task 4 test).
5. A look id unknown to this version (a file from a newer version) is rejected with the existing readable error, not a crash (Task 1 test `rejects an unknown template id`).

---

### Task 1: Groups, look ids and shared samples

**Files:**

- Modify: `src/content/schema.ts`, `src/templates/types.ts`, `src/templates/registry.ts`, the five existing `src/templates/<group>/template.ts`
- Create: `src/templates/groups.ts`, `src/templates/samples/{developer,educator,healthcare,creative,business,other}.ts`, `src/templates/looks/<id>.ts` for the 13 new ids
- Test: `src/templates/registry.test.ts`, `src/content/schema.test.ts`

**Interfaces:**

- Produces (`schema.ts`): `TEMPLATE_IDS` extended with the 13 new ids (existing five first, unchanged).
- Produces (`groups.ts`): `TEMPLATE_GROUPS = ['developer','educator','healthcare','creative','business','other'] as const`; `type TemplateGroup`; `GROUP_LABELS: Record<TemplateGroup, string>`.
- Produces (`types.ts`): `TemplateDefinition` gains `group: TemplateGroup` and `palette?: PaletteOverrides`, where `type Palette = { bg: string; fg: string; muted: string; surface: string; border: string }` and `type PaletteOverrides = Partial<Record<Theme['mode'], Partial<Palette>>>`. `label` becomes the look name.
- Produces (`samples/<group>.ts`): `sampleFor(group: TemplateGroup): Omit<Content, 'template' | 'theme'>`. Moves the five existing samples out of the template files unchanged; adds Other's (Riley Morgan: About, Experience, Projects, Skills, Contact).
- Produces (`registry.ts`): `makeStarter(id: TemplateId, group: TemplateGroup, theme: Theme): Content`; `TEMPLATES` (18, grouped in group order, existing look first in each group); `getTemplate(id)`; `looksInGroup(group: TemplateGroup): readonly TemplateDefinition[]`.
- New looks' `loadScene` points at `./scenes/placeholder` (a component returning `null`) until Task 3.

- [ ] **Step 1: Write failing tests** in `registry.test.ts` (keep existing `it.each` tests, now over all 18 ids):
  - `there are three looks in every group` → `TEMPLATE_GROUPS.every((g) => looksInGroup(g).length === 3)`.
  - `looks in a group share the group's sample` → for each group, every look's `starterContent` minus `template`/`theme` deep-equals `sampleFor(group)`.
  - `old template ids still parse and keep their look` → `parseContent({...fullContentFixture(), template: 'healthcare'}).ok` and `getTemplate('healthcare').label === 'Helix'` and group `healthcare`; same for the other four (Wireframe, Globe, Blob, Bars).
  - In `schema.test.ts`: `rejects an unknown template id` → `parseContent({...fullContentFixture(), template: 'other-holograms'}).ok === false`.
- [ ] **Step 2:** `npx vitest run src/templates src/content` → FAIL (`looksInGroup` missing).
- [ ] **Step 3:** Implement the interfaces. Starting values for new looks (adjust shades only if the AA test fails):

  | id                  | label      | mode / accent   | layout fonts                  | palette override                                                                       |
  | ------------------- | ---------- | --------------- | ----------------------------- | -------------------------------------------------------------------------------------- |
  | developer-terminal  | Terminal   | dark `#22c55e`  | all `font-mono`               | dark: bg `#050805`, fg `#d1fae5`, muted `#86efac`, surface `#0b130b`, border `#14532d` |
  | developer-minimal   | Minimal    | light `#4f46e5` | sans                          | none                                                                                   |
  | educator-chalkboard | Chalkboard | dark `#fde68a`  | serif                         | dark: bg `#1f3a2e`, fg `#f5f5f0`, muted `#c7d2c9`, surface `#27473a`, border `#3b5f4f` |
  | educator-classic    | Classic    | light `#7c2d12` | serif                         | light: bg `#fbf8f1`                                                                    |
  | healthcare-soft     | Soft       | light `#0e7490` | sans                          | light: bg `#fdf6f9`, surface `#ffffff`                                                 |
  | healthcare-clinical | Clinical   | light `#1d4ed8` | sans                          | light: bg `#f8fafc`                                                                    |
  | creative-gallery    | Gallery    | light `#c2410c` | sans, bold uppercase headings | light: bg `#ffffff`, surface `#f5f5f4`                                                 |
  | creative-neon       | Neon       | dark `#e879f9`  | sans                          | dark: bg `#120318`, surface `#1d0826`, border `#3b0f4a`                                |
  | business-executive  | Executive  | dark `#d4a017`  | serif headings, sans body     | dark: bg `#0b1530`, surface `#111e40`, border `#1e2f5c`                                |
  | business-clean      | Clean      | light `#15803d` | sans                          | none                                                                                   |
  | other-minimal       | Minimal    | light `#4b5563` | sans                          | none                                                                                   |
  | other-bold          | Bold       | dark `#fb923c`  | sans, black headings          | dark: bg `#170a2e`, surface `#22103f`, border `#3b1d63`                                |
  | other-starfield     | Starfield  | dark `#93c5fd`  | sans                          | dark: bg `#03040a`, surface `#0b0d18`                                                  |

- [ ] **Step 4:** `npx vitest run` → PASS (AA test for overrides comes in Task 2; it may still use the base palette here).
- [ ] **Step 5:** Commit `feat: add look groups and 13 new looks with shared samples`.

### Task 2: Palettes per look

**Files:**

- Modify: `src/site/themeVars.ts`, `src/site/Site.tsx`, `src/editor/panels/ThemePanel.tsx`, `src/templates/registry.test.ts`
- Test: `src/site/themeVars.test.ts`

**Interfaces:**

- Consumes: `TemplateDefinition.palette`, `getTemplate`.
- Produces (`themeVars.ts`): `paletteFor(templateId: TemplateId, mode: Theme['mode']): Palette` (base `PALETTES[mode]` merged with that mode's override only); `themeToCssVars(theme: Theme, palette: Palette): CSSProperties`.

- [ ] **Step 1: Write failing tests:**
  - `paletteFor applies the look's override for its mode` → `paletteFor('educator-chalkboard','dark').bg === '#1f3a2e'`.
  - `paletteFor falls back to the base palette for the other mode` → `paletteFor('educator-chalkboard','light')` equals `PALETTES.light`.
  - `themeToCssVars uses the given palette` → `--bg` equals the passed palette's bg.
  - Registry: change the AA test to `contrastRatio(accent, paletteFor(id, mode).bg) >= 4.5` for all 18 looks; also `muted` text ≥ 4.5 against `bg` for every look with an override.
  - ThemePanel (in `App.test.tsx`): `the readability warning uses the look's palette` → with template `educator-chalkboard`, mode dark, accent `#fde68a` → no warning; accent `#1f3a2e` → warning.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; `Site` and `ThemePanel` call `paletteFor(content.template, theme.mode)`. **Step 4:** Run → PASS (adjust Task 1 colours if an AA test fails).
- [ ] **Step 5:** Commit `feat: let looks override palette colours`.

### Task 3: Reusable 3D scenes for the new looks

**Files:**

- Create: `src/templates/scenes/{CubeGrid,TorusKnot,Rings,Molecule,EcgLine,Frames,LineRibbon,ParticleField,WaveSurface}.tsx`, and in each new look folder a `Scene.tsx` that renders one component with its settings
- Modify: the 13 `looks/<id>.ts` `loadScene` entries
- Delete: `src/templates/scenes/placeholder.tsx`
- Test: `src/templates/scenes.test.ts`

**Interfaces:**

- Consumes: `SceneProps` (`accent`, `mode`, `quality`).
- Every scene component takes `SceneProps` plus its own optional settings with defaults. Mapping (geometry and motion are the builder's call within the spec):
  - developer-terminal → `CubeGrid` (16×16 grid, `low` 8×8, heights follow a moving sine wave, emissive accent)
  - developer-minimal → `TorusKnot` (one knot, slow rotation, standard material)
  - educator-chalkboard → `Rings` (3 orbit rings + core sphere, chalky matte)
  - educator-classic → `Molecule` (chain of ~7 linked spheres)
  - healthcare-soft → `EcgLine` (heartbeat line drawn left to right, looping)
  - healthcare-clinical → `Molecule` (cluster layout, ~12 spheres)
  - creative-gallery → `Frames` (6 tilted plane frames, `low` 3, gently floating)
  - creative-neon → `Rings` (glowing tori, additive blending)
  - business-executive → `LineRibbon` (line graph rising into place, ribbon extruded)
  - business-clean → `CubeGrid` (static isometric stacked blocks variant)
  - other-minimal → `ParticleField` (≈400 soft dots, slow drift)
  - other-bold → `WaveSurface` (plane geometry displaced by moving sine waves)
  - other-starfield → `ParticleField` (≈2000 small stars, `low` 1000, slow forward drift)

- [ ] **Step 1: Write failing test** `every look's scene loads a component` → for each of the 18 ids, `typeof (await getTemplate(id).loadScene()).default === 'function'` and the placeholder module is no longer referenced (no look's `loadScene` resolves to the placeholder's default).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement the components and look scenes. **Step 4:** Run → PASS; `npm run build`; confirm in `build-manifest.json` that the site entry chunk does not statically import three (still only `dynamicImports`).
- [ ] **Step 5:** Visual check: build, generate one check page per new look (inline content as before), view each in the browser pane at desktop and 375 px width. Fix anything unreadable or off-screen.
- [ ] **Step 6:** Commit `feat: add 3D scenes for the new looks`.

### Task 4: Grouped picker and look switching

**Files:**

- Modify: `src/editor/panels/TemplatePicker.tsx`, `src/editor/store.ts` (only if a test needs it), `src/editor/App.test.tsx`
- Test: `src/editor/TemplatePicker.test.tsx`

**Interfaces:**

- Consumes: `TEMPLATE_GROUPS`, `GROUP_LABELS`, `looksInGroup`, `getTemplate`, store `switchTemplate`, `loadSample`, `contentIsSample`.
- Picker: a tablist (`role="tablist"`, `aria-label="Template group"`) of six tabs; the selected tab's panel holds a radiogroup (`aria-label="Look"`) of that group's looks, each a radio labelled with the look name and description, with an accent swatch. The selected tab defaults to the current look's group and follows it when the content changes from elsewhere (import, reset). Switching tabs does not change the content; picking a look does.
- Store behaviour stays: untouched sample → picking a look loads that look's starter; after edits → keeps content, applies the look's default theme unless customised.

- [ ] **Step 1: Write failing tests** in `TemplatePicker.test.tsx`:
  - `opens on the current look's group` → store template `creative-neon` → tab "Creative / Designer" has `aria-selected="true"` and radio "Neon" is checked.
  - `switching tabs shows that group's looks without changing the content` → click tab "Other" → radios Minimal, Bold, Starfield visible; store template unchanged.
  - `picking a look in another group on a fresh editor loads that group's sample` → click tab "Other", radio "Starfield" → template `other-starfield`, name "Riley Morgan".
  - `after editing, picking a look keeps the content and a customised accent` → set name "Kim Lee", accent `#123456`; pick Business › Executive → name "Kim Lee", accent `#123456`, template `business-executive`.
  - Update `App.test.tsx` template tests to the tab-then-look flow (Healthcare tab → Helix).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Browser check of the picker at desktop and 375 px (tabs wrap or scroll without page overflow; the editor-layout E2E still passes).
- [ ] **Step 6:** Commit `feat: pick looks by group in the editor`.

### Task 5: End-to-end, docs and verification

**Files:**

- Modify: `e2e/export.spec.ts`, `README.md`

- [ ] **Step 1:** Update the E2E journey: open the editor, choose tab "Other", look "Starfield", rename to `Test Person E2E`, download, serve under `/my-site/`, and assert the heading, title, canvas-or-fallback, and no console errors. Keep the first-visit no-alert check.
- [ ] **Step 2:** README: replace the templates table with the 18 looks grouped by profession plus Other; update "Adding a template" to "Adding a look" (id in `TEMPLATE_IDS`, `looks/<id>.ts` with `group`, a `Scene.tsx`, register; the registry tests check sample, colours and scene).
- [ ] **Step 3:** Full verification: `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build && npm run test:e2e` → all pass; report real output.
- [ ] **Step 4:** Commit `docs: document looks and update the export journey`. Do not push; ask the user.
