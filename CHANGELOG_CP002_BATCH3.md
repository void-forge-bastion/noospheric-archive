# WEB-CP002 // BATCH 3 CHANGELOG
- **Ingested 100% Verbatim**: One-Shot *Black Salt and a Cup by the Village Gate* (`VFB-OS1-P01.js`, 2,275 words) — total live chapters: **63** (SS1: 31, SS2: 31, Foemile: 1).
- **New Canon Registries** (extracted from all 5 Spin-offs & One-shots: Corvus, Murus, Cinder-Wagon, Foemile, O-tar):
  - `data/registry/personnel.js` + `.json` (21 key personnel dossiers)
  - `data/registry/factions.js` + `.json` (9 factions & Knight Houses)
  - `data/registry/timeline.js` + `.json` (17 master chronological milestones, `~885.M41` to `Cycle 89`)
- **UI Upgrade**: Added interactive **Noospheric Canon Registry** panel (`js/registry.js`) with Personnel / Factions / Timeline switcher in `index.html`.
- **Next Batch (Batch 3B)**: Verbatim chapter-by-chapter ingestion of the 4 multi-part Spin-offs (`Corvus` 15p, `Murus` 16p, `Cinder-Wagon` 8p, `O-tar` 15p = 54 chapters) via `scripts/ingest_canon.py` without truncation.
