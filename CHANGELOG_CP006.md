# WEB-CP006 // ORBITAL MEGASTRUCTURE — geothermal upgrade
Base: WEB-CP005D_Integrated_Archive.zip (known deployed checkpoint, not a fresh clone of the live GitHub repo).

## Features
- Upgraded procedural fortress: 71,132 triangles in high quality, 51,392 in low quality (hull alone). Added layered armor, framed industrial bays, pipes, deck machinery, more tower detailing and a nested underside geothermal collector.
- Reusable animated orbital craft: eight in High, four in Low. Illustrative vessels only, not a canon fleet manifest or docking simulation.
- Historical Veridian Prime 2D orbit: glowing stream and upward moving pulses from planetary surface to fortress underside; symbol faces its intake toward planet. Pause / rate affect the stream. Reset restores phase.
- 3D inspection: real curved procedural Veridian surface, animated orange energy conduit, warm collector lighting; toggle energy and traffic independently. Energy is enabled only in the 015.M42 and Cycle 75 Veridian snapshots; it is not enabled in O-tar Cycle 88/89. Exact physical transfer technology, orbital distance, structures and vessel details are artistic representations, not additional canon.
- FPS sample and actual triangle count; high/low geometry + device pixel-ratio cap; one static hull buffer and reused craft buffer. Idle rendering when traffic/energy/spin are all off. Hidden sector/page suspension and WebGL fallback on context loss. No new external dependencies in production.
- Direct inspector entry paints the orbital background before opening.
- 4 changed production files: index.html, css/orbital-forge.css, js/bastion-3d.js, js/orbital-engine.js. Cache version CP006.

## Validation
- Existing atlas timeline and lifecycle tests pass, new orbital raster/era gating test passes (requires @napi-rs/canvas for the test only).
- Actual GLES2 shader compile/link, draw calls and framebuffer readback under Mesa EGL software rendering passed. This is not the WebGL browser API or Honor GT GPU. Native framebuffer and 2D Canvas inspected.
- Playwright browser test included for later execution; this environment's Chromium executable was missing, so browser/FPS/touch/fullscreen and actual deployment are NOT verified.
- Manuscripts (117), Gallery registry, all other data, Project AIDA and timeline unchanged byte-for-byte. Integrated ZIP is a source archive without the original 266 gallery image binaries. Never replace production with this archive wholesale.

## Deployment
Use **WEB-CP006_Deploy_Overlay.zip** for existing CP005-D GitHub Pages. Back up / commit current branch, compare index.html with current live source and merge only CP006 changes if locally edited. Overlay contains only four production files plus this changelog/tests. Do not delete any existing assets or chapters. Test branch, then publish and reload with fresh cache.
Standalone VFB-CP006_Orbital_Preview.html works offline on a WebGL capable browser. Use it to review the Veridian and O-tar scenes before publishing.
Rollback: revert the Git commit or restore the four production files from CP005-D. Keep prior ZIP untouched.
Next QA: compare High/Low FPS on HONOR GT, rotate/pinch, inspect energy beam, toggle traffic and energy, inspect O-tar, navigate atlas/chapter/gallery/AIDA, then validate Pages.
