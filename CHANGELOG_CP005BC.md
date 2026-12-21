# WEB-CP005BC — Orbital Forge integration
Source: WEB-CP005A_StarMap.zip (590,686 bytes). This is a new checkpoint, not a replacement of the source ZIP.

## Changes
- Sector 03: click a planet or its dedicated selector, then enter the orbital scene or directly inspect the 3D Bastion. Click the VFB marker for the orbital scene.
- Historical location follows the existing era registry: CD-942 / Veridian Prime in 015.M42 and Cycle 75; CD-941 / O-tar in Cycles 88 and 89. A historical switch button is shown for inactive locations.
- Orbital scene: animated schematic, pause, rate, reset, related published chapter links and return to atlas.
- 3D: native WebGL, original procedural six-dock gothic-industrial station, rotate, pinch/wheel zoom, keyboard, reset, quality toggle, auto rotation, fullscreen and 2D fallback. No new external JS dependencies.
- Cartography: planet quick buttons, mobile orbit scaling, pointer capture, corrected orbit time units, actual frame delta, existing timeline registry excerpts by matching location (all eras, not a strict date filter), chapter navigation resets reader filter.
- The map loop and orbital/3D animation suspend when sector or tab is inactive; 3D geometry is built only when inspected.
- Scale/orbits/architecture are marked as illustrative, not a canonical blueprint or orbit simulation. Existing registry cites 320 km. No new manuscript content added.
- Corrected a mismatched Foemile record label and linked the Geothermal Vein chapter to Veridian.

## Verification / limitations
- Node syntax checks; mock DOM test of both eras, atlas → orbit/3D, return and sector lifecycle; mesh vertices/normals checked (26,372 / 25,112 triangles).
- Verified all 117 chapter module paths and atlas chapter IDs, unchanged manuscript, Aida and gallery assets/registry relative to the supplied ZIP.
- Supplied source contains ZERO Gallery images and its gallery manifest is empty, despite the earlier 266-image changelog claim. The overlay deliberately omits gallery files. Do not use this full checkpoint to overwrite a live repository's gallery registry or image directory.
- Real browser shader, visual, mobile touch and GitHub Pages QA remain pending. This is CP005-B/C integrated plus partial CP005-D timeline support, not a verified production release.

## Installation
Local test: extract full checkpoint to a new directory, open index.html, pass boot, select Sector 03, choose CD-942 then Veridian Prime, enter orbital view or inspect 3D.
Live repository: prefer the OVERLAY archive, after checking current index/main against CP005-A. Overlay includes CP005-A entry points to support a CP004 base. If live index/main have other changes, merge their differences manually. Copy only included code paths into the existing repository. Do not delete or regenerate existing gallery assets or manifests. Commit on a test branch and check Pages before merging.
Rollback: original unmodified WEB-CP005A_StarMap.zip or restore affected files from pre-update Git commit.
