/* ==========================================================================
   WEB-CP001 // APPLICATION BOOTSTRAP
   ========================================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const app = window.ARCHIVE_APP;

    // 1. Initialize Boot / Roleplay Login Screen
    app.boot.init();

    // 2. Initialize Blast Doors & Sector Navigation
    app.doors.init(function (newSector) {
      if (newSector === 'aida') {
        app.aidaScope.resize();
      }
      if (app.starMap) {
        app.starMap.setActive(newSector === 'cartography');
      }
    });

    // 3. Initialize CRT FX Toggle
    const fxBtn = document.getElementById('btn-fx-toggle');
    if (fxBtn) {
      fxBtn.addEventListener('click', function () {
        const enabled = document.body.classList.toggle('fx-enabled');
        fxBtn.textContent = enabled ? 'FX: ON' : 'FX: OFF';
      });
    }

    // 4. Initialize Sector 01 Reader & Dynamic Titan Roster
    app.reader.init();
    if (app.registry) app.registry.init();
    if (app.gallery) app.gallery.init();

    // 5. Initialize Cogitator Background Canvas
    app.background.init();

    // 6. Initialize Sector 02 Project AIDA Illustrative Oscilloscope
    app.aidaScope.init();
    if (app.starMap) app.starMap.init();
    if (app.atlasTimeline) app.atlasTimeline.init();
  });
})();
