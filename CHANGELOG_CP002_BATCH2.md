# WEB-CP002 Batch 2 — Modular Lore Architecture & Season 2 Canon Integration

- **Checkpoint ID:** `WEB-CP002-B2`
- **Base Source:** `WEB-CP002_Batch1_SS1_Archive_v1.1.zip`
- **Protocol:** `RO-001` (Option A — Offline-safe modular `.js` lazy-loading + companion `.json` for audit)

## Modified Files
- `index.html` — Switched to `data/lore/manifest.js` and `data/registry/titans.js`; added season filter & Titan era container hooks.
- `js/reader.js` — Implemented dynamic `<script>` lazy-loading (`window.ARCHIVE_LOAD_CHAPTER`), season filter tabs (`ALL / SS1 / SS2`), 18+ warning banner, and season-specific Titan Roster switcher (`END OF SS1` / `END OF SS2`).
- `css/layout.css` — Appended incremental styles for season pills, `18+` tags, loading indicator, and Titan era tabs.

## New Files
- `data/lore/manifest.js` & `data/lore/manifest.json` — Lightweight index for all 62 chapters.
- `data/lore/ss1/arc01..03/*.js` — 31 modular Season 1 files (migrated verbatim from Batch 1 v1.1, preserving `Heavy Heat-weapon` canon fix).
- `data/lore/ss2/VFB-S02-P01.js` .. `VFB-S02-P31.js` — 31 modular Season 2 files (100% verbatim uncensored from `SS 2 Void-Forge Bastion Universe Chính thức.docx`, 47479 words).
- `data/registry/titans.js` & `data/registry/titans.json` — Dual-era Titan Registry (End of SS1: 10 entries; End of SS2: 13 entries including `Amarok`, `Ferrum Talon`, absorbed Delta-Seven Warhounds, destroyed `Delta-Seven Warlord`, and allied `Ryza Warmaster Titan`).
- `scripts/ingest_canon.py` — Reusable Python ingestion & checksum automation script.
- `CHECKSUM_REPORT_CP002_B2.json` — Full SHA-256 verification ledger.

## Unchanged Files (Copied Verbatim from Batch 1)
- `css/theme.css`, `css/boot.css`, `css/blast-doors.css`
- `js/utils.js`, `js/boot.js`, `js/blast-doors.js`, `js/background.js`, `js/aida-scope.js`, `js/main.js`

## Privacy & Rollback
- **Excluded:** `Ss 3 Void-Forge Bastion` and `Aida – Planetary Archives (Worldbuilding Bible)`.
- **Rollback:** Revert to `WEB-CP002_Batch1_SS1_Archive_v1.1.zip` in `04_WEBSITE` (untouched).
- **Next Step:** `WEB-CP002 Batch 3` — Automated ingestion of 5 published Spin-offs/One-shots (`Corvus`, `Murus`, `CINDER-WAGON`, `Black Salt`, `O-tar`) + Personnel/Faction/Timeline registries.
