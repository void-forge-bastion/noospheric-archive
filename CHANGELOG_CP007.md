# CP007 — Veridian Industrial Survey & Orbital Freight
Base: CP006. Rollback: original CP006 overlay/full archive. No changes to chapters, data registries, MOC gallery paths, AIDA, or existing assets.

- Historical Veridian view uses a large industrial horizon and a blue-white animated upward microwave conduit. The 70% figure is the archive's surplus thermal yield, not 70% of the planet's total output.
- Separate interactive projected-sphere survey: 42 billion citizens, polar granaries, Obsidian Spire, Sector 04, ground installations, southern mining, and illustrative logistics site. Geographic placements, ground textures and dimensions are artistic estimates. Two polar granary complexes are author-supplied context; the manuscript confirms both polar reserves.
- Six staggered 42-second freight schedules. Three begin on/return to Veridian's surface; three arrive/depart from space. Ships approach radial berths, hold still for seven seconds, transfer visible cargo containers, turn and depart. On O-tar and unlinked eras all routes are space-only. Fictional schedules, vessel appearances and berth assignments are illustrative.
- Four quality tiers: Low 60,416; High 91,580; Ultra 164,924; Omnissiah 345,532 base triangles when the Veridian horizon is present. Actual rendered counts include active craft, cargo and conduit; no fabricated FPS claims. Defaults to High; no external dependency. Higher tiers intentionally add architecture rather than arbitrary subdivision.
- Survey uses a Canvas 2D projection of a sphere; the orbital inspection is native WebGL. Interactive touch, keyboard, zoom, era gates and hidden-view frame suspension retained.

## Deploy
Extract the Deploy Overlay into the existing CP006 repository root, preserving folder structure. Commit/push the five production files to GitHub Pages. Do not delete gallery assets or replace the entire remote working directory. The integrated archive is a checkpoint and does not include externally managed original gallery media.
Open the independent preview HTML locally to try without deployment. In Sector 03 select CD-942 / historical Cycle 75 and open the orbital viewer. Click QUALITY to cycle four levels, TRAFFIC to stop/start traffic, SURVEY VERIDIAN PRIME for the separate globe.

## Validation
PASS: JS syntax; geometry / six freight paths, exact 7-second dwell, era restrictions and polar projection test; Canvas orbit lifecycle; atlas lifecycle and timeline suites; native Mesa EGL/GLES2 shader compilation and program linking. Data/assets directories are byte-identical to CP006. Browser-level mobile interaction, full rendering and FPS on actual hardware remain to be verified (Chromium unavailable in build environment).
