/* ==========================================================================
   WEB-CP001 // ROLEPLAY COGITATOR BOOT & MANUAL LOGIN CONTROLLER
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.boot = (function () {
  'use strict';

  function init() {
    const utils = window.ARCHIVE_APP.utils;
    const bootScreen = document.getElementById('boot-screen');
    const btnLogin = document.getElementById('btn-boot-login');
    const btnSkip = document.getElementById('btn-skip-boot');
    const bootStatus = document.getElementById('boot-status');
    const bootLoader = document.getElementById('boot-loader');
    const bootBarFill = document.getElementById('boot-bar-fill');
    const bootTask = document.getElementById('boot-loader-task');
    const bootPct = document.getElementById('boot-loader-pct');

    if (!bootScreen) return;

    let bootCompleted = false;
    let bootRunning = false;

    function finishBoot() {
      if (bootCompleted) return;
      bootCompleted = true;
      bootScreen.classList.add('hidden');
      const hubTitle = document.querySelector('#view-hub .decode-target');
      utils.decodeText(hubTitle, 'CENTRAL NOOSPHERIC ARCHIVE');
    }

    function triggerLogin(e) {
      if (e) e.preventDefault();
      if (bootRunning || bootCompleted) return;
      bootRunning = true;

      btnLogin.disabled = true;
      btnLogin.textContent = '[ VERIFYING SIGNATURE... ]';
      bootStatus.textContent = 'CLEARANCE VERIFIED // SIGMA-LEVEL ACCESS GRANTED';
      bootStatus.classList.add('granted');
      bootLoader.classList.add('active');

      const steps = [
        { p: 14, t: 'DECRYPTING NOOSPHERIC HANDSHAKE...', d: 180 },
        { p: 31, t: 'MOUNTING SECTOR 01 // VOID-FORGE BASTION...', d: 240 },
        { p: 36, t: 'VERIFYING LEGIO MURUS TITAN LEDGER...', d: 220 },
        { p: 64, t: 'MOUNTING SECTOR 02 // RW-19377 AIDA SOLVER...', d: 260 },
        { p: 82, t: 'CALIBRATING CRT PHOSPHOR MATRIX...', d: 210 },
        { p: 100, t: 'BULKHEAD UNSEALED // ENTERING ARCHIVE', d: 240 }
      ];

      let idx = 0;
      function nextStep() {
        if (bootCompleted) return;
        if (idx >= steps.length) {
          setTimeout(finishBoot, 220);
          return;
        }
        const s = steps[idx++];
        bootBarFill.style.width = s.p + '%';
        bootPct.textContent = s.p + '%';
        bootTask.textContent = s.t;
        setTimeout(nextStep, s.d);
      }
      nextStep();
    }

    utils.bindTap(btnLogin, triggerLogin);
    utils.bindTap(btnSkip, function (e) {
      if (e) e.preventDefault();
      finishBoot();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !bootCompleted && !bootRunning) {
        triggerLogin(e);
      }
    });
  }

  return { init: init };
})();
