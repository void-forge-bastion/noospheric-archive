/* ==========================================================================
   WEB-CP001 // DYNAMIC COGITATOR CANVAS (BATTERY & MOBILE OPTIMIZED)
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.background = (function () {
  'use strict';

  function init() {
    const bgCanvas = document.getElementById('cogitator-bg');
    if (!bgCanvas) return;
    const bgCtx = bgCanvas.getContext('2d');
    let bgW = 0;
    let bgH = 0;
    let gridOffset = 0;

    function resizeBg() {
      bgW = bgCanvas.width = window.innerWidth;
      bgH = bgCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeBg);
    resizeBg();

    // Scale node count for mobile performance
    const nodeCount = window.innerWidth < 640 ? 22 : 36;
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        hex: '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0'),
        phase: Math.random() * Math.PI * 2
      });
    }

    function getSectorRGB() {
      const sector = window.ARCHIVE_APP.doors.getCurrentSector();
      if (sector === 'bastion') return '255, 59, 48';
      if (sector === 'aida') return '0, 229, 255';
      return '255, 176, 0';
    }

    function drawBg(t) {
      // Pause canvas draws when tab is backgrounded (saves battery on mobile)
      if (!document.hidden) {
        bgCtx.clearRect(0, 0, bgW, bgH);
        const rgb = getSectorRGB();
        gridOffset = (gridOffset + 0.18) % 48;

        bgCtx.strokeStyle = 'rgba(' + rgb + ', 0.06)';
        bgCtx.lineWidth = 1;
        bgCtx.beginPath();
        for (let x = gridOffset; x < bgW; x += 48) {
          bgCtx.moveTo(x, 0);
          bgCtx.lineTo(x, bgH);
        }
        for (let y = gridOffset; y < bgH; y += 48) {
          bgCtx.moveTo(0, y);
          bgCtx.lineTo(bgW, y);
        }
        bgCtx.stroke();

        bgCtx.font = '10px monospace';
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x = (n.x + n.vx + bgW) % bgW;
          n.y = (n.y + n.vy + bgH) % bgH;
          const pulse = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.002 + n.phase));

          bgCtx.fillStyle = 'rgba(' + rgb + ', ' + pulse.toFixed(2) + ')';
          bgCtx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
          if (i % 3 === 0) {
            bgCtx.fillStyle = 'rgba(' + rgb + ', ' + (pulse * 0.45).toFixed(2) + ')';
            bgCtx.fillText(n.hex, n.x + 6, n.y + 3);
          }
        }
      }
      requestAnimationFrame(drawBg);
    }

    requestAnimationFrame(drawBg);
  }

  return { init: init };
})();
