# Template looks — Design

Date: 2026-12-05
Status: Approved 2026-12-05
Builds on: `2026-12-03-portfolio-kit-design.md`

## Intent

People want more choice than one look per profession, and some people don't fit any of the five
professions. Each profession gets several **looks**, and a new **Other** group offers freestyle looks that
aren't tied to any job.

Approach chosen by the user: looks per profession (A). The alternative, a style picker for each page
section (B), was deferred.

## Goals

- Three looks for each profession, plus three looks under **Other**: 18 in total, 13 of them new.
- Every look has its own colours, fonts and 3D hero.
- Switching looks keeps the person's content.
- On an untouched editor, picking a look in another group loads that group's sample. This is the
  existing "sample until edited" rule.
- Sites saved or exported before this change still open unchanged.

## Non-goals

- Style options for each page section (approach B).
- New section types.
- Web fonts. Looks use system font stacks (sans, serif, mono) so exported sites stay self-contained.

## The looks

| Group      | Look                 | Mode                               | 3D hero                                                  |
| ---------- | -------------------- | ---------------------------------- | -------------------------------------------------------- |
| Developer  | Wireframe (existing) | dark                               | floating wireframe shapes                                |
| Developer  | Terminal             | dark, green on black, monospace    | grid of glowing cubes rising and falling like a waveform |
| Developer  | Minimal              | light                              | one slowly turning torus knot                            |
| Educator   | Globe (existing)     | light                              | globe of points                                          |
| Educator   | Chalkboard           | dark green board, chalk-white text | orbiting rings around a core, like an atom               |
| Educator   | Classic              | light, serif                       | molecule chain of linked spheres                         |
| Healthcare | Helix (existing)     | light                              | DNA double helix                                         |
| Healthcare | Soft                 | light pastel                       | 3D heartbeat (ECG) line sweeping across                  |
| Healthcare | Clinical             | light, crisp blue                  | molecule cluster                                         |
| Creative   | Blob (existing)      | dark                               | glossy morphing blob                                     |
| Creative   | Gallery              | light, image-first                 | floating tilted picture frames                           |
| Creative   | Neon                 | dark purple                        | glowing neon rings                                       |
| Business   | Bars (existing)      | light                              | rising 3D bar chart                                      |
| Business   | Executive            | dark navy and gold                 | rising 3D line graph ribbon                              |
| Business   | Clean                | light                              | isometric stack of blocks                                |
| Other      | Minimal              | light                              | soft field of floating dots                              |
| Other      | Bold                 | dark, vivid gradient               | rolling wave surface                                     |
| Other      | Starfield            | dark                               | slow drifting star field                                 |

Scenes are built from about eight reusable scene components, such as a particle field, rings, a wave
surface and blocks. Several looks share a component with different settings, which keeps the code and
the download size down.

## Design

- **Content format: no migration.** `template` keeps holding a single id. The five existing ids stay as
  they are, so saved work and exported sites keep working. New ids are added, such as
  `developer-terminal` and `other-starfield`. Each template definition gains a `group`
  (`developer | educator | healthcare | creative | business | other`). `schemaVersion` stays at 1.
- **Sample content belongs to the group.** All looks in a group share their group's fictional sample.
  Other gets a neutral one ("Riley Morgan", generic About, Experience, Projects, Skills and Contact)
  that works for any job.
- **Palettes for each look.** A look can override the light or dark palette (background, text, muted,
  surface, border). Chalkboard needs a green board, for example. The site's colour variables and the
  editor's readability warning both use the look's palette. Every look's default colours must pass
  WCAG AA, as today.
- **3D rules are unchanged:** lazy-loaded, `aria-hidden`, a static fallback for reduced motion or no
  WebGL, lower detail on phones, and paused when off-screen. Only the selected look's scene downloads.

### Editor picker

```
TEMPLATE
[Developer] [Educator] [Healthcare] [Creative] [Business] [Other]   ← group tabs
┌───────────┐ ┌───────────┐ ┌───────────┐
│ ● Wirefr. │ │ ● Terminal│ │ ● Minimal │   ← looks in the chosen group,
│ dark      │ │ green/mono│ │ light     │     each with a colour swatch
└───────────┘ └───────────┘ └───────────┘
[Start over with sample content]
```

## Testing

- Registry tests run for every look: the sample is valid, the id matches, the default colours are
  readable with the look's palette, and the group is set.
- A backward-compatibility test: content saved with the old five ids still opens.
- Picker tests: changing group tabs shows that group's looks; on an untouched editor, picking a look in
  another group loads that group's sample; after editing, it keeps the person's content.
- A browser check of all 13 new scenes, including the end-to-end test with one new look.

## Left to the builder

The exact colours, geometry and animation of each look, within the rules above, and the Other sample
text.
