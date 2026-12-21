# CP008 — INDUSTRIAL WATCH / LIVING ORBIT
Base: locally verified CP007 integrated archive. Rollback: CP007. This release is additive; it preserves every existing chapter, registry, gallery path and Project AIDA module. Original gallery images remain managed separately, as in earlier checkpoints.

## Changes
- Original procedural vessel designs: 12 ore freighters, six heavy haulers, three personnel carriers and nine orbital lighters. Four distinct silhouettes, armor plating, freight holds, tiered Gothic-industrial bridges, amber portholes and emissive plasma exhausts. These are interpretive designs, not reproduced proprietary ship assets or additional lore.
- 30 simulated vessels grouped into six berths, five per berth, staggered 18 seconds across a 90-second cycle. In historical Veridian orbit, nine lighters and three freighters have surface launch/return legs. Other ships transit space; on O-tar, all 30 are space-only. Some surface vessels are hidden while landed. Seven-second stationary unloading, three-second turning, segregated flight lanes, lifting/travel/lowering cargo crane. No orbital physical simulation or canon ship roster asserted.
- Planet: curved industrial horizon, clustered amber city networks, moving semi-transparent cloud shell with advection and independent cloud toggles, bright blue-white thermal beam. Globe survey uses cached inverse sphere projection, 8 Hz weather refresh, drag/pinch/keyboard and polar markers.
- Added 246 shared cooling/pressure-control modules, six loading gantries and animated trolleys, ropes and crates. The shared mesh is GPU-instanced where ANGLE_instanced_arrays is available. Low / High / Ultra / Omnissiah geometry tiers retained. Low/High/Ultra use fleet distance LOD; Omnissiah submits full fleet detail. Non-instanced fallback submits half the extra modules and reports real counts. Adaptive changes resolution only, not geometry tier (65–100% render scale).
- Cinema mode: 48-second loop through orbital overview, freight terminal, cathedral, and planet horizon. Drag/wheel returns to free orbit. Separate 12-second browser frame benchmark includes average FPS, P95 frame time, mean submitted triangles and draw calls. It is not an isolated GPU test. Hidden viewers and tabs stop animation/benchmark.
- CP008 historical full-detail geometry calculation (all effects enabled; normal instancing path): 1,266,492–1,363,416 submitted triangles across the 90-second cycle depending on airborne ships. Test mock frame: 1,288,020 submitted triangles / 14 draw calls. These are counts, not measured mobile FPS.

## Deployment
Extract WEB-CP008_Deploy_Overlay.zip into the existing CP007 repository root, preserving paths. Commit/push index.html, css/orbital-forge.css, js/industrial-engine.js, js/bastion-3d.js, js/orbital-engine.js and js/veridian-survey.js. Do not delete external gallery assets or replace the whole remote repo. The full archive is a source checkpoint. Standalone HTML preview requires only WebGL and does not need network access.
Go to Sector 03 → CD-942 → historical Cycle 75 → inspect Bastion. Default is High. QUALITY cycles High → Ultra → Omnissiah → Low. Try Cinema, Clouds and benchmark. If the device heats up or performance dips, lower quality. O-tar still has no Veridian geothermal link or weather shell.

## Validation
PASS: all JS syntax; byte-identical prior data/assets; legacy atlas, timeline and orbital lifecycle/geometry suites; CP008 fleet types, exclusive berth windows, sampled bounding-radius separation across both era states, seven-second dwell, crane movement, texture/mesh validation; simulated renderer loop including draw/triangle accounting and 12-second benchmark logic; actual Canvas globe/cloud pixel animation and lifecycle; real native Mesa EGL/GLES2 GLSL compilation, linking and rasterization for overview, docking and clouds at high / maximum quality. Native test renders through individual draw calls; the WebGL instancing path is tested by simulated calls. Actual phone FPS, thermal behavior, mobile touch UI, browser/WebGL integration and GitHub Pages deployment remain unverified here because Chromium is not installed.

## Repeat tests locally
From archive root:
`node tests/cp008-fleet.test.cjs`
`node tests/cp008-render-loop.test.cjs`
`node tests/cp008-survey.test.cjs` (requires @napi-rs/canvas)
`QUALITY=3 node tests/cp008-native-export.cjs && python tests/cp008-native-render.py` (Linux with Mesa EGL/GLESv2 and Pillow; writes .qa-cp008)
`CHROMIUM=/path/to/chromium node tests/cp006-render.test.cjs` (Playwright browser integration, now updated for CP008)
