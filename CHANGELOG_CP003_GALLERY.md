# WEB-CP003 // AUTOMATED PHYSICAL MOC GALLERY ENGINE
- **New Subtab**: `[ PHYSICAL MOC GALLERY ]` inside Sector 01 (`Void-Forge Bastion`).
- **New Modules**:
  - `js/gallery.js`: Filterable collection grid (`loading="lazy"`) + keyboard-enabled Cogitator Lightbox (`Prev`/`Next`/`Esc`).
  - `scripts/build_gallery.py`: Zero-dependency Python 3 auto-indexer (works on Termux, Windows, Linux, Colab). Scans `assets/gallery/*/` and outputs offline-safe `data/registry/gallery.js` + `gallery.json`.
  - `assets/gallery/`: Pre-created starter folders (`deus-mechanicus`, `aeterna-murus`, `crimson-vow`, `ursus-hyboreas`, `amarok-dire-wolf`, `warhounds`, `other-40k-mocs`) + `README_GALLERY.txt`.
- **Preserved**: All 117 verbatim canon chapters + Personnel/Factions/Timeline/Titans registries from `WEB-CP002-B3B2`.
