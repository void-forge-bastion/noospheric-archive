/* ==========================================================================
   WEB-CP004 // SECTOR 02: PROJECT AIDA VERIFIED GCM TELEMETRY & SCOPE
   Anchored to verified LMDZ Generic GCM Checkpoint CP104 (RW19377-R31-DR2).
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.aidaScope = (function () {
  'use strict';

  let scopeCanvas = null;
  let scopeCtx = null;
  let scopePhase = 0;

  function resizeScope() {
    if (!scopeCanvas) return;
    const rect = scopeCanvas.getBoundingClientRect();
    if (rect.width > 0) {
      scopeCanvas.width = rect.width;
      scopeCanvas.height = 250;
    }
  }

  function renderVerifiedTables(aida) {
    const specsBody = document.getElementById('aida-specs-body');
    const pipeBody = document.getElementById('aida-pipeline-body');
    if (specsBody && aida && aida.planetaryParams && aida.day1State) {
      const p = aida.planetaryParams;
      const d = aida.day1State;
      const rows = [
        ['PLANETARY RADIUS / GRAVITY', p.radius_km.toLocaleString() + ' km // ' + p.gravity_ms2.toFixed(2) + ' m/s² (1.59 g)'],
        ['ROTATION / ORBITAL PERIOD', p.day_hours + ' h solar day (' + p.day_sec.toLocaleString() + ' s) // ' + p.year_days + ' Aida days/yr'],
        ['ORBITAL ENVELOPE (RW-19377)', p.periastron_au + ' – ' + p.apoastron_au + ' AU (e = ' + p.eccentricity.toFixed(3) + ', obliquity ' + p.obliquity_deg + '°)'],
        ['HOST STAR / FLUX AT 1 AU', 'T_bb = ' + p.stellar_Tbb_K + ' K Red Giant // F(1 AU) = ' + p.flux_1au_Wm2.toLocaleString() + ' W/m²'],
        ['ATMOSPHERE & OPACITY', 'H₂/He/N₂/CO₂ + H₂Ovar (μ = ' + p.molar_mass_gmol.toFixed(2) + ' g/mol, c_p = ' + p.cpp_JkgK + ' J/kg·K)'],
        ['SURFACE PRESSURE / MASS', (d.ps_mean_Pa / 1000).toFixed(2) + ' kPa (' + d.ps_mean_Pa.toFixed(1) + ' Pa) // 4.91 × 10¹⁸ kg'],
        ['CP104 DAY-1 SURFACE TEMP', d.tsurf_mean_K.toFixed(2) + ' K (' + (d.tsurf_mean_K - 273.15).toFixed(2) + ' °C) [Range: ' + d.tsurf_min_K.toFixed(1) + '–' + d.tsurf_max_K.toFixed(1) + ' K]'],
        ['CP104 TOA RADIATIVE BUDGET', 'SW↓ ' + d.toa_sw_dn_Wm2.toFixed(1) + ' // ASR ' + d.toa_sw_abs_Wm2.toFixed(1) + ' // OLR ' + d.toa_lw_out_Wm2.toFixed(1) + ' // Net +' + d.toa_net_Wm2.toFixed(2) + ' W/m²'],
        ['GCM GRID & CORR-K', aida.gcmBuild.grid + ' // ' + aida.gcmBuild.corrk]
      ];
      specsBody.innerHTML = rows.map(function (r) {
        return '<div class="stat-row"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
      }).join('');
    }
    if (pipeBody && aida && aida.verificationPipeline) {
      pipeBody.innerHTML = aida.verificationPipeline.map(function (item) {
        return '<div class="stat-row"><span><strong>' + item.stage + '</strong> — ' + item.scope + '</span><span class="badge ok">' + item.status + '</span></div>';
      }).join('');
    }
  }

  function init() {
    const aida = window.ARCHIVE_AIDA || {
      planetaryParams: { eccentricity: 0.051 },
      day1State: { tsurf_mean_K: 300.05, toa_sw_abs_Wm2: 314.18, toa_lw_out_Wm2: 260.13, toa_net_Wm2: 54.05 }
    };
    renderVerifiedTables(aida);

    scopeCanvas = document.getElementById('aida-scope');
    if (!scopeCanvas) return;
    scopeCtx = scopeCanvas.getContext('2d');

    const slEcc = document.getElementById('sl-ecc');
    const slH2o = document.getElementById('sl-h2o');
    const slMir = document.getElementById('sl-mir');
    const btnReset = document.getElementById('btn-aida-reset');

    const valEcc = document.getElementById('val-ecc');
    const valH2o = document.getElementById('val-h2o');
    const valMir = document.getElementById('val-mir');

    const outFlux = document.getElementById('out-flux');
    const outDtrad = document.getElementById('out-dtrad');
    const outTemp = document.getElementById('out-temp');
    const outRegime = document.getElementById('out-regime');
    const modeBadge = document.getElementById('aida-mode-badge');

    // Anchor default sliders to CP104 baseline
    const BASE_E = 0.05;
    const BASE_H2O = 1.0; // 1.0x CP104 H2O vapor column
    const BASE_MIR = 0;   // 0% perturbation = exact CP104

    if (slEcc) slEcc.value = BASE_E.toFixed(2);
    if (slH2o) { slH2o.min = '0.2'; slH2o.max = '3.0'; slH2o.step = '0.1'; slH2o.value = BASE_H2O.toFixed(1); }
    if (slMir) slMir.value = String(BASE_MIR);

    window.addEventListener('resize', resizeScope);
    resizeScope();

    function updateAidaTelemetry() {
      const e = parseFloat(slEcc.value);
      const h2oScale = parseFloat(slH2o.value);
      const mir = parseFloat(slMir.value);

      const isBaseline = Math.abs(e - BASE_E) < 0.005 && Math.abs(h2oScale - BASE_H2O) < 0.05 && mir === 0;

      valEcc.textContent = e.toFixed(2) + (Math.abs(e - BASE_E) < 0.005 ? ' (CP104)' : '');
      valH2o.textContent = h2oScale.toFixed(1) + '×' + (Math.abs(h2oScale - BASE_H2O) < 0.05 ? ' (CP104)' : '');
      valMir.textContent = '+' + mir.toFixed(0) + '%';

      const d = aida.day1State;
      const eccFactor = Math.sqrt(1 - BASE_E * BASE_E) / Math.sqrt(1 - e * e);
      const asr = d.toa_sw_abs_Wm2 * eccFactor * (1 + mir / 100);
      const olr = d.toa_lw_out_Wm2 - (h2oScale - 1.0) * 18.5;
      const netToa = asr - olr;
      const tempK = d.tsurf_mean_K + (netToa - d.toa_net_Wm2) * 0.28;
      const tempC = tempK - 273.15;

      outFlux.textContent = 'ASR ' + asr.toFixed(1) + ' / OLR ' + olr.toFixed(1) + ' W/m²';
      outDtrad.textContent = (netToa >= 0 ? '+' : '') + netToa.toFixed(2) + ' W/m² (TOA Net)';
      outTemp.textContent = tempK.toFixed(2) + ' K (' + tempC.toFixed(2) + ' °C)';

      if (modeBadge) {
        modeBadge.textContent = isBaseline ? 'VERIFIED CP104' : 'PERTURBATION';
        modeBadge.className = isBaseline ? 'badge ok' : 'badge warn';
      }

      if (isBaseline) {
        outRegime.textContent = 'CP104 VERIFIED SPIN-UP (WARM OCEAN)';
        outRegime.style.color = '#38e54d';
      } else if (tempK > 325) {
        outRegime.textContent = 'MOIST RUNAWAY THRESHOLD';
        outRegime.style.color = '#ff3b30';
      } else if (tempK < 273) {
        outRegime.textContent = 'GLACIAL / SEA-ICE ONSET';
        outRegime.style.color = '#5eb8ff';
      } else if (e > 0.25) {
        outRegime.textContent = 'HIGH-ECCENTRICITY SEASONAL SWING';
        outRegime.style.color = '#ffb000';
      } else {
        outRegime.textContent = 'PERTURBED OCEAN EQUILIBRIUM';
        outRegime.style.color = '#00e5ff';
      }
    }

    [slEcc, slH2o, slMir].forEach(function (el) {
      if (el) el.addEventListener('input', updateAidaTelemetry);
    });
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        slEcc.value = BASE_E.toFixed(2);
        slH2o.value = BASE_H2O.toFixed(1);
        slMir.value = String(BASE_MIR);
        updateAidaTelemetry();
      });
    }
    updateAidaTelemetry();

    function drawScope() {
      const activeSector = window.ARCHIVE_APP.doors.getCurrentSector();
      if (!document.hidden && activeSector === 'aida') {
        const w = scopeCanvas.width;
        const h = scopeCanvas.height;
        if (w > 0 && h > 0) {
          const e = parseFloat(slEcc.value);
          const h2oScale = parseFloat(slH2o.value);
          const mir = parseFloat(slMir.value);

          scopeCtx.fillStyle = '#04090d';
          scopeCtx.fillRect(0, 0, w, h);

          scopeCtx.strokeStyle = 'rgba(0, 229, 255, 0.12)';
          scopeCtx.lineWidth = 1;
          scopeCtx.beginPath();
          for (let x = 0; x < w; x += 36) { scopeCtx.moveTo(x, 0); scopeCtx.lineTo(x, h); }
          for (let y = 0; y < h; y += 36) { scopeCtx.moveTo(0, y); scopeCtx.lineTo(w, y); }
          scopeCtx.stroke();

          // Wave 1: Absorbed Shortwave Flux (ASR)
          scopeCtx.strokeStyle = '#00e5ff';
          scopeCtx.lineWidth = 2;
          scopeCtx.beginPath();
          for (let x = 0; x < w; x++) {
            const nx = (x / w) * Math.PI * 4 + scopePhase;
            const amp = 22 + e * 90;
            const mirSpike = Math.sin(nx * 2.7 - scopePhase * 1.4) * (mir * 0.9);
            const y = h * 0.42 - Math.sin(nx) * amp * 0.55 - mirSpike * 0.5;
            if (x === 0) scopeCtx.moveTo(x, y); else scopeCtx.lineTo(x, y);
          }
          scopeCtx.stroke();

          // Wave 2: Outgoing Longwave Radiation (OLR / H2Ovar 38x36 Correlated-k)
          scopeCtx.strokeStyle = 'rgba(255, 176, 0, 0.85)';
          scopeCtx.lineWidth = 1.6;
          scopeCtx.beginPath();
          for (let x = 0; x < w; x++) {
            const nx = (x / w) * Math.PI * 4 + scopePhase * 0.65;
            const y = h * 0.62 + Math.cos(nx) * (12 + h2oScale * 14);
            if (x === 0) scopeCtx.moveTo(x, y); else scopeCtx.lineTo(x, y);
          }
          scopeCtx.stroke();

          scopePhase += 0.03;
        }
      }
      requestAnimationFrame(drawScope);
    }

    requestAnimationFrame(drawScope);
  }

  return { init: init, resize: resizeScope };
})();
