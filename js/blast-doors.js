/* ==========================================================================
   WEB-CP001 // BLAST DOORS RANDOM DAMAGE & SECTOR TRANSITION ENGINE
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.doors = (function () {
  'use strict';

  let isTransitioning = false;
  let currentSector = 'hub';
  let onSectorChangeCallback = null;

  function generateDoorDamage(doorLeft, doorRight) {
    [doorLeft, doorRight].forEach(function (leaf) {
      if (!leaf) return;
      leaf.innerHTML = '';

      // 4–6 industrial dents
      const dentCount = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < dentCount; i++) {
        const d = document.createElement('div');
        d.className = 'door-dent';
        const size = 26 + Math.random() * 58;
        d.style.width = size + 'px';
        d.style.height = size + 'px';
        d.style.left = (8 + Math.random() * 76) + '%';
        d.style.top = (6 + Math.random() * 82) + '%';
        leaf.appendChild(d);
      }

      // 5–8 shrapnel scratches
      const scratchCount = 5 + Math.floor(Math.random() * 4);
      for (let i = 0; i < scratchCount; i++) {
        const s = document.createElement('div');
        s.className = 'door-scratch';
        s.style.width = (40 + Math.random() * 110) + 'px';
        s.style.left = (5 + Math.random() * 75) + '%';
        s.style.top = (8 + Math.random() * 84) + '%';
        s.style.transform = 'rotate(' + (-35 + Math.random() * 70) + 'deg)';
        leaf.appendChild(s);
      }

      // 2–3 soot/oil smudges
      const sootCount = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < sootCount; i++) {
        const o = document.createElement('div');
        o.className = 'door-soot';
        const size = 70 + Math.random() * 120;
        o.style.width = size + 'px';
        o.style.height = size + 'px';
        o.style.left = (Math.random() * 70) + '%';
        o.style.top = (Math.random() * 75) + '%';
        leaf.appendChild(o);
      }

      // 1–2 riveted weld patches
      const patchCount = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < patchCount; i++) {
        const p = document.createElement('div');
        p.className = 'door-patch';
        p.style.width = (54 + Math.random() * 68) + 'px';
        p.style.height = (36 + Math.random() * 44) + 'px';
        p.style.left = (12 + Math.random() * 62) + '%';
        p.style.top = (14 + Math.random() * 68) + '%';
        leaf.appendChild(p);
      }
    });
  }

  function switchSector(targetSector) {
    const doors = document.getElementById('blast-doors');
    const doorTelemetry = document.getElementById('door-telemetry');
    const utils = window.ARCHIVE_APP.utils;

    if (!doors || isTransitioning || targetSector === currentSector) return;
    isTransitioning = true;

    doorTelemetry.textContent = 'BULKHEAD SEALED // DECRYPTING SECTOR...';
    doors.className = 'active closing';

    // 1. Impact flash & Opus Machina lock engage (280ms)
    setTimeout(function () {
      doors.className = 'active locked flash ratchet';

      currentSector = targetSector;
      document.body.setAttribute('data-sector', targetSector);

      document.querySelectorAll('.sector-view').forEach(function (v) {
        v.classList.remove('active');
      });
      const activeView = document.getElementById('view-' + targetSector);
      if (activeView) activeView.classList.add('active');

      document.querySelectorAll('.topbar .nav-btn[data-target]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-target') === targetSector);
      });

      window.scrollTo({ top: 0, behavior: 'instant' });
      if (typeof onSectorChangeCallback === 'function') {
        onSectorChangeCallback(targetSector);
      }
    }, 280);

    // 2. Clearance verified message
    setTimeout(function () {
      doorTelemetry.textContent = 'CLEARANCE VERIFIED // UNSEALING HYDRAULICS';
    }, 720);

    // 3. Stuttering 1000ms hydraulic open
    setTimeout(function () {
      doors.className = 'active opening';
      const titleEl = document.querySelector('#view-' + targetSector + ' .decode-target');
      if (titleEl) utils.decodeText(titleEl, titleEl.textContent);
    }, 940);

    // 4. Release overlay completely
    setTimeout(function () {
      doors.className = '';
      isTransitioning = false;
    }, 1980);
  }

  function init(onSectorChange) {
    onSectorChangeCallback = onSectorChange;
    const doorLeft = document.getElementById('door-left');
    const doorRight = document.getElementById('door-right');
    generateDoorDamage(doorLeft, doorRight);

    document.querySelectorAll('[data-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchSector(btn.getAttribute('data-target'));
      });
    });

    document.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchSector(btn.getAttribute('data-jump'));
      });
    });
  }

  function getCurrentSector() {
    return currentSector;
  }

  return {
    init: init,
    switchSector: switchSector,
    getCurrentSector: getCurrentSector
  };
})();
