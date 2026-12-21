# WEB-CP005-D // Historical Navigator

Base: WEB-CP005BC_Integrated_Archive.zip. This checkpoint includes CP005-A/B/C and D. Original published manuscript, original registry chronology, Gallery registry/media, Aida telemetry, Bastion 3D and orbital engine remain byte-identical to CP005BC.

## Features
- Dedicated Sector 03 chronicle navigator: 17 registry events in source order plus 4 explicitly undated related records.
- Filter by system, body, region or outside/unmapped; search dates, events, chapter IDs and chapter titles.
- Event dossiers link to published chapter modules and mapped objects. Location buttons focus the atlas and pause the illustrative orbit for inspection; explicit snapshot keys select 015.M42, Cycle 75, 88 or 89 as appropriate. Unassigned dates leave the current era unchanged. No dates have been invented or converted.
- Explicit cross-reference registry: data/registry/atlas-timeline.json and its offline JS mirror. Links are editorial related-chapter references, not exhaustive evidence. Multi-location events include each supported mapped location; locations outside existing systems have no fictional coordinates.
- Planets can zoom on selection; selected-body ring; glow/shaded planet rendering and deterministic background stars; improved drag threshold and pointer-capture cleanup.
- Timeline hidden when entering orbital/3D scene; restored on returning to atlas. Existing source registry remains accessible elsewhere.

## Verification
- Node syntax checks on all JS; 21-record reference/mapping checks, mocked DOM navigation, filter/search/clear, empty results and chapter/map dispatch.
- Mocked 2D focus, era gating, pane/sector transitions, synthetic touch pinch, finite 3D mesh normals; portable tests in tests/ (node tests/atlas-timeline.test.cjs and node tests/atlas-lifecycle.test.cjs).
- Rendered a 380px-wide 2D atlas overview with a native Canvas backend and inspected output. This is not a browser or touchscreen test.
- Integrity check: all 117 manuscript modules, Aida, Gallery and original timeline paths/data are unchanged. ZIP source still has 0 gallery images. The overlay omits ALL gallery files to preserve live assets.
- Browser layout, actual GPU shader, real mobile and GitHub Pages deployment have NOT been tested; do not call this a verified production release.

## Deployment
Local: extract Integrated Archive to a fresh directory; open index.html, complete boot, choose Sector 03, browse Historical Navigator.
GitHub: use cumulative Deploy Overlay against compatible CP004/CP005 source, compare index.html/main.js with current repository first, merge conflicts/manual changes rather than blindly overwriting. Copy only the included files (including new JS registry and CSS). Do not delete or regenerate gallery files. Test on a branch before production. If current website is CP005BC, overlay also contains its existing CP005-A/B/C components.
Rollback: restore pre-update Git commit (preferred), or previous WEB-CP005BC checkpoint. Keep this ZIP, this changelog, and the earlier CP005BC changelog for resumption.
