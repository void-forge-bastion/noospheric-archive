/* ==========================================================================
   WEB-CP005-A // INTERACTIVE STELLAR CARTOGRAPHY ENGINE (CANVAS 2D, RO-001)
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.starMap = (function () {
  'use strict';

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let isActive = false;

  let data = null;
  let currentSystemId = null; // null = Sub-Sector IX overview
  let selectedObj = null;
  let currentEraKey = '015.M42';

  let playing = true;
  let timeSpeed = 1;
  let showOrbits = true;
  let showLabels = true;
  let simTime = 0;

  // Camera transform (pan + zoom)
  let camX = 0;
  let camY = 0;
  let zoom = 1;
  let targetZoom = 1;
  let targetCamX = 0;
  let targetCamY = 0;

  // Pointer & pinch tracking
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let downX=0, downY=0;
  let activePointers = {};
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  let hitTargets = [];
  let orbital = null;
  let lastFrameTime = null;
  const stars = Array.from({length:100},(_,i)=>({x:((i*137+47)%997)/997,y:((i*251+83)%991)/991,a:.12+(i%6)*.07,r:i%11===0?1.15:.55}));

  function closeOrbital() {
    if (orbital) { orbital.destroy(); orbital = null; }
    document.getElementById('starmap-orbital-host').hidden = true;
    document.getElementById('starmap-atlas-layout').hidden = false;
    const timeline = document.getElementById('atlas-timeline');
    if (timeline) timeline.hidden = false;
    if (isActive) { resize(); if (!rafId) rafId = requestAnimationFrame(renderFrame); }
  }

  function openOrbital(body, system, inspect) {
    const era = getActiveEra();
    if (!era || era.bastionBody !== body.id || !window.VFBOrbital) return;
    if (orbital) orbital.destroy();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null; lastFrameTime = null;
    const host = document.getElementById('starmap-orbital-host');
    document.getElementById('starmap-atlas-layout').hidden = true;
    const timeline = document.getElementById('atlas-timeline');
    if (timeline) timeline.hidden = true;
    host.hidden = false;
    orbital = window.VFBOrbital.mount(host, {
      body: body, system: system, era: era,
      onBack: closeOrbital, onChapter: openChapterInBastion
    });
    orbital.setActive(isActive);
    if (inspect) orbital.inspect();
    else host.scrollIntoView({block:'start', behavior:'smooth'});
  }


  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(460 * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function getActiveSystem() {
    if (!currentSystemId || !data) return null;
    return (data.systems || []).find(function (s) { return s.id === currentSystemId; }) || null;
  }

  function getActiveEra() {
    if (!data || !data.eras) return null;
    return data.eras.find(function (e) { return e.key === currentEraKey; }) || data.eras[0];
  }

  function resetCamera(animated) {
    targetCamX = 0;
    targetCamY = 0;
    targetZoom = 1;
    if (!animated) {
      camX = 0;
      camY = 0;
      zoom = 1;
    }
  }

  function openChapterInBastion(chapterId) {
    if (!chapterId) return;
    if (window.ARCHIVE_APP.doors) {
      window.ARCHIVE_APP.doors.switchSector('bastion');
    }
    setTimeout(function () {
      const tab = document.querySelector('[data-subtab="bastion-reader"]');
      if (tab) tab.click();
      const all = document.querySelector('#season-filter-tabs .season-pill');
      if (all) all.click();
      const btn = document.querySelector('.chapter-item[data-chapter="' + chapterId + '"]');
      if (btn) btn.click();
    }, 380);
  }

  function renderDossier() {
    const bodyEl = document.getElementById('starmap-dossier-body');
    const badgeEl = document.getElementById('starmap-dossier-badge');
    if (!bodyEl || !data) return;

    const era = getActiveEra();
    const sys = getActiveSystem();

    if (selectedObj && selectedObj.kind === 'body') {
      const b = selectedObj.body;
      const s = selectedObj.system;
      if (badgeEl) badgeEl.textContent = b.dataStatus || 'CANON';

      let instHtml = '';
      if (b.installations && b.installations.length) {
        instHtml = '<div class="dossier-section"><div class="dossier-label">ORBITAL INSTALLATIONS</div>' +
          b.installations.map(function (inst) {
            const here = era && era.bastionBody === b.id;
            const eraNote = here ? 'Active in orbit during ' + era.label
              : 'Not in this orbit during the selected era';
            return '<div class="dossier-event">' +
              '<strong>' + esc(inst.name) + '</strong>' +
              '<div>' + esc(inst.scaleNote) + ' // ' + esc(eraNote) + '</div>' +
              (here ? '<button type="button" class="action-btn dossier-link-btn" data-orbital-scene="1">[ ENTER ORBITAL VIEW ]</button>' +
                '<button type="button" class="nav-btn dossier-link-btn" data-inspect-bastion="1">[ INSPECT VOID-FORGE BASTION // 3D ]</button>' :
                '<button type="button" class="nav-btn dossier-link-btn" data-historical-orbit="1">[ SWITCH TO BASTION ERA ]</button>') +
            '</div>';
          }).join('') + '</div>';
      }

      let linkHtml = '';
      if (b.linkSector === 'aida') {
        linkHtml = '<div class="dossier-section"><button type="button" class="action-btn dossier-link-btn" data-jump-aida="1">[ OPEN SECTOR 02 // PROJECT AIDA ]</button></div>';
      }

      let eventsHtml = '';
      if (b.events && b.events.length) {
        eventsHtml = '<div class="dossier-section"><div class="dossier-label">RELATED CHAPTER IDs</div>' +
          b.events.map(function (cid) {
            return '<button type="button" class="nav-btn dossier-link-btn" data-open-chapter="' + esc(cid) + '">[ ' + esc(cid) + ' ]</button> ';
          }).join('') + '</div>';
      }

      bodyEl.innerHTML =
        '<div class="stat-row"><span>OBJECT</span><span>' + esc(b.name) + '</span></div>' +
        '<div class="stat-row"><span>SYSTEM</span><span>' + esc(s.id) + '</span></div>' +
        '<div class="stat-row"><span>FACTION</span><span>' + esc(b.faction) + '</span></div>' +
        '<p class="panel-desc">' + esc(b.summary) + '</p>' +
        instHtml + eventsHtml + linkHtml;
    } else if (sys) {
      if (badgeEl) badgeEl.textContent = sys.type;
      const evHtml = (sys.events || []).map(function (ev) {
        return '<div class="dossier-event">' +
          '<strong>' + esc(ev.cycle) + ' — ' + esc(ev.title) + '</strong>' +
          '<button type="button" class="nav-btn dossier-link-btn" data-open-chapter="' + esc(ev.chapterId) + '">[ OPEN ' + esc(ev.chapterId) + ' ]</button>' +
        '</div>';
      }).join('');

      bodyEl.innerHTML =
        '<div class="stat-row"><span>SYSTEM</span><span>' + esc(sys.name) + '</span></div>' +
        '<div class="stat-row"><span>STAR</span><span>' + esc(sys.star.name) + '</span></div>' +
        '<div class="stat-row"><span>BODIES</span><span>' + (sys.bodies || []).length + '</span></div>' +
        '<p class="panel-desc">' + esc(sys.summary) + '</p>' +
        '<div class="dossier-section"><div class="dossier-label">HISTORICAL EVENTS</div>' + evHtml + '</div>';
    } else {
      if (badgeEl) badgeEl.textContent = 'SUB-SECTOR IX';
      const eraInfo = era ? (era.label + ' // Bastion: ' + era.bastionSystem) : '';
      bodyEl.innerHTML =
        '<div class="stat-row"><span>REGION</span><span>' + esc(data.subSector.name) + '</span></div>' +
        '<div class="stat-row"><span>ERA</span><span>' + esc(eraInfo) + '</span></div>' +
        '<div class="stat-row"><span>SYSTEMS</span><span>' + (data.systems || []).length + ' (CD-942, CD-941, RW-19377)</span></div>' +
        '<p class="panel-desc">' + esc(data.subSector.summary) + '</p>' +
        '<p class="starmap-note">' + esc(data.subSector.notes) + '</p>';
    }

    bodyEl.querySelectorAll('[data-open-chapter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openChapterInBastion(btn.getAttribute('data-open-chapter'));
      });
    });
    bodyEl.querySelectorAll('[data-jump-aida]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.ARCHIVE_APP.doors) window.ARCHIVE_APP.doors.switchSector('aida');
      });
    });
    bodyEl.querySelectorAll('[data-inspect-bastion]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (selectedObj && selectedObj.kind === 'body') openOrbital(selectedObj.body, selectedObj.system, true);
      });
    });
    bodyEl.querySelectorAll('[data-orbital-scene]').forEach(function(btn) {
      btn.addEventListener('click', function() { openOrbital(selectedObj.body, selectedObj.system, false); });
    });
    bodyEl.querySelectorAll('[data-historical-orbit]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const historical = data.eras.find(e => e.bastionBody === selectedObj.body.id);
        if (!historical) return;
        currentEraKey = historical.key;
        document.getElementById('starmap-era-select').value = historical.key;
        renderDossier();
        openOrbital(selectedObj.body, selectedObj.system, false);
      });
    });
    syncBodyButtons();
  }

  function drawStar(x,y,r,color){
    const glow=ctx.createRadialGradient(x,y,0,x,y,r*2.4);
    glow.addColorStop(0,color);glow.addColorStop(.23,color);
    glow.addColorStop(.55,color+'40');glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,r*2.4,0,Math.PI*2);ctx.fill();
    const disk=ctx.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);
    disk.addColorStop(0,'#fff4d5');disk.addColorStop(.45,color);disk.addColorStop(1,color+'b0');
    ctx.fillStyle=disk;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }

  function drawPlanet(x,y,b){
    const r=b.radius,col=b.color||'#68d8ff';
    const disk=ctx.createRadialGradient(x-r*.35,y-r*.35,0,x+r*.28,y+r*.3,r*1.25);
    disk.addColorStop(0,'#dfd6c6');disk.addColorStop(.25,col);disk.addColorStop(.65,col);disk.addColorStop(1,'#0a1019');
    ctx.fillStyle=disk;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=col+'a0';ctx.lineWidth=.6;ctx.stroke();
  }

  function drawSubSectorOverview(w, h) {
    hitTargets = [];
    const systems = data.systems || [];
    const era = getActiveEra();

    // Subtle transit links between systems
    ctx.strokeStyle = 'rgba(104, 216, 255, 0.22)';
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    systems.forEach(function (s, idx) {
      const sx = w * 0.5 + s.coords.x * w * 0.72;
      const sy = h * 0.5 + s.coords.y * h * 0.72;
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    systems.forEach(function (s) {
      const sx = w * 0.5 + s.coords.x * w * 0.72;
      const sy = h * 0.5 + s.coords.y * h * 0.72;
      const r = s.star.radius || 14;

      // Outer selection ring if Bastion is currently in this system for selected era
      if (era && era.bastionSystem === s.id) {
        ctx.strokeStyle = 'rgba(255, 59, 48, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 11, 0, Math.PI * 2);
        ctx.stroke();
      }

      drawStar(sx,sy,r,s.star.color||'#ffb000');

      if (showLabels) {
        ctx.fillStyle = '#e6dcc8';
        ctx.font = '11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(s.id, sx, sy + r + 16);
        ctx.fillStyle = '#8c8577';
        ctx.font = '10px monospace';
        ctx.fillText(s.type, sx, sy + r + 29);
      }

      hitTargets.push({ x: sx, y: sy, r: r + 10, kind: 'system', system: s });
    });
  }

  function drawSystemView(w, h, sys) {
    hitTargets = [];
    const cx = w * 0.5;
    const cy = h * 0.5;
    const era = getActiveEra();

    // Central Star
    drawStar(cx,cy,sys.star.radius+6,sys.star.color||'#ffb000');

    if (showLabels) {
      ctx.fillStyle = '#e6dcc8';
      ctx.font = '11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sys.star.name, cx, cy + sys.star.radius + 22);
    }

    const orbitScale = Math.min(1, (w / 2 - 25) / 152);
    const markers = [];
    (sys.bodies || []).forEach(function (b, index) {
      if (showOrbits) {
        ctx.strokeStyle = 'rgba(56, 229, 77, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, b.orbitRadius * orbitScale, 0, Math.PI * 2);
        ctx.stroke();
      }

      const angle = simTime * (b.orbitSpeed || 0.0003) * 0.35 + index * 2.1;
      const bx = cx + Math.cos(angle) * b.orbitRadius * orbitScale;
      const by = cy + Math.sin(angle) * b.orbitRadius * orbitScale;

      drawPlanet(bx,by,b);

      if (selectedObj?.body?.id === b.id) {
        ctx.strokeStyle = '#68d8ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(bx, by, b.radius + 7, 0, Math.PI*2); ctx.stroke();
      }

      // Void-Forge Bastion orbital marker when in active era
      if (b.installations && era && era.bastionBody === b.id) {
        const mx = bx + Math.cos(simTime * 0.002) * (b.radius + 11);
        const my = by + Math.sin(simTime * 0.002) * (b.radius + 11);
        markers.push({x: mx, y: my, r: 8, kind: 'installation', body: b, system: sys});
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath();
        ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
        ctx.fill();
        if (showLabels) {
          ctx.fillStyle = '#ff8a5b';
          ctx.font = '9px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('VFB', mx + 6, my + 3);
        }
      }

      if (showLabels) {
        ctx.fillStyle = '#e6dcc8';
        ctx.font = '11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(b.name, bx, by + b.radius + 14);
      }

      hitTargets.push({ x: bx, y: by, r: b.radius + 9, kind: 'body', body: b, system: sys });
    });
    hitTargets.push(...markers);
  }

  function renderFrame() {
    if (!isActive || orbital || document.hidden || !canvas || !ctx) {
      rafId = null;
      return;
    }

    const w = canvas.clientWidth || 720;
    const h = 460;

    // Smooth animated zoom/pan interpolation
    zoom += (targetZoom - zoom) * 0.14;
    camX += (targetCamX - camX) * 0.14;
    camY += (targetCamY - camY) * 0.14;

    const now = performance.now();
    const dt = lastFrameTime === null ? 0 : Math.min(50, now-lastFrameTime);
    lastFrameTime = now;
    if (playing) simTime += dt * timeSpeed;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#04070a';
    ctx.fillRect(0, 0, w, h);
    for (const s of stars) {
      ctx.fillStyle='rgba(185,211,222,'+s.a+')';
      ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fill();
    }

    // Subtle cogitator grid
    ctx.strokeStyle = 'rgba(56, 229, 77, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += 48) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0; y < h; y += 48) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    ctx.save();
    ctx.translate(w * 0.5 + camX, h * 0.5 + camY);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    const sys = getActiveSystem();
    if (sys) drawSystemView(w, h, sys);
    else drawSubSectorOverview(w, h);

    ctx.restore();

    const hudZoom = document.getElementById('starmap-hud-zoom');
    const hudMode = document.getElementById('starmap-hud-mode');
    if (hudZoom) hudZoom.textContent = 'ZOOM: ' + zoom.toFixed(2) + '×';
    if (hudMode) hudMode.textContent = 'VIEW: ' + (sys ? sys.id : 'SUB-SECTOR IX') + (playing ? ' // ' + timeSpeed + '×' : ' // PAUSED');

    rafId = requestAnimationFrame(renderFrame);
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const w = rect.width;
    const h = 460;
    return {
      x: (sx - (w * 0.5 + camX)) / zoom + w * 0.5,
      y: (sy - (h * 0.5 + camY)) / zoom + h * 0.5
    };
  }

  function handleCanvasTap(clientX, clientY) {
    const pt = screenToWorld(clientX, clientY);
    for (let i = hitTargets.length - 1; i >= 0; i--) {
      const t = hitTargets[i];
      const dx = pt.x - t.x;
      const dy = pt.y - t.y;
      if (dx * dx + dy * dy <= t.r * t.r) {
        if (t.kind === 'system') {
          currentSystemId = t.system.id;
          selectedObj = null;
          targetZoom = 1.18;
          targetCamX = 0;
          targetCamY = 0;
          syncSystemButtons();
          renderDossier();
        } else if (t.kind === 'installation') {
          selectedObj = {kind:'body', body:t.body, system:t.system};
          renderDossier();
          openOrbital(t.body,t.system,false);
        } else if (t.kind === 'body') {
          focusLocation(t.system.id,t.body.id,null,false);
        }
        return;
      }
    }
  }

  function focusLocation(systemId, bodyId, eraKey, scroll = true) {
    if (!data || !canvas) return false;
    const sys = systemId ? data.systems.find(s=>s.id===systemId) : null;
    const body = bodyId ? sys?.bodies.find(b=>b.id===bodyId) : null;
    if ((systemId&&!sys)||(bodyId&&!body)) return false;
    if (eraKey && !data.eras.some(e=>e.key===eraKey)) return false;
    if (orbital) closeOrbital();
    if (eraKey) {
      currentEraKey=eraKey;
      document.getElementById('starmap-era-select').value=eraKey;
    }
    currentSystemId=sys?.id||null;
    selectedObj=body?{kind:'body',body,system:sys}:null;
    resetCamera(true);
    if(body){
      playing=false;
      document.getElementById('btn-starmap-play').textContent='[ PLAY ]';
      const w=canvas.clientWidth||720, idx=sys.bodies.indexOf(body);
      const angle=simTime*(body.orbitSpeed||.0003)*.35+idx*2.1;
      const scale=Math.min(1, (w/2-25)/152);
      targetZoom=1.65;
      targetCamX=-Math.cos(angle)*body.orbitRadius*scale*targetZoom;
      targetCamY=-Math.sin(angle)*body.orbitRadius*scale*targetZoom;
    }
    syncSystemButtons();
    renderDossier();
    if(scroll) document.getElementById('starmap-atlas-layout').scrollIntoView({block:'start',behavior:'smooth'});
    return true;
  }

  function syncSystemButtons() {
    document.querySelectorAll('[data-starmap-sys]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-starmap-sys') === (currentSystemId || 'overview'));
    });
  }

  function syncBodyButtons() {
    const bar = document.getElementById('starmap-body-buttons');
    const sys = getActiveSystem();
    if (!bar) return;
    bar.replaceChildren();
    (sys?.bodies || []).forEach(function(b) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-btn' + (selectedObj?.body?.id === b.id ? ' active' : '');
      btn.textContent = b.name;
      btn.addEventListener('click', function() {
        focusLocation(sys.id,b.id,null,false);
      });
      bar.appendChild(btn);
    });
  }

  function setActive(active) {
    isActive = active;
    lastFrameTime = null;
    if (!active) {activePointers={};isDragging=false;canvas?.classList.remove('dragging');}
    if (orbital) {
      orbital.setActive(active);
      return;
    }
    if (active) {
      resize();
      renderDossier();
      if (!rafId) rafId = requestAnimationFrame(renderFrame);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function init() {
    data = window.ARCHIVE_STAR_MAP;
    canvas = document.getElementById('starmap-canvas');
    if (!canvas || !data) return;
    ctx = canvas.getContext('2d');

    // Era selector
    const eraSel = document.getElementById('starmap-era-select');
    if (eraSel && data.eras) {
      eraSel.innerHTML = data.eras.map(function (e) {
        return '<option value="' + esc(e.key) + '">' + esc(e.label) + '</option>';
      }).join('');
      eraSel.addEventListener('change', function () {
        currentEraKey = eraSel.value;
        renderDossier();
      });
    }

    // System quick buttons
    const sysBar = document.getElementById('starmap-system-buttons');
    if (sysBar) {
      const items = [{ id: 'overview', label: 'SUB-SECTOR IX' }].concat(
        (data.systems || []).map(function (s) { return { id: s.id, label: s.id }; })
      );
      sysBar.innerHTML = items.map(function (it) {
        return '<button type="button" class="nav-btn' + (it.id === 'overview' ? ' active' : '') + '" data-starmap-sys="' + esc(it.id) + '">' + esc(it.label) + '</button>';
      }).join('');
      sysBar.querySelectorAll('[data-starmap-sys]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const val = btn.getAttribute('data-starmap-sys');
          currentSystemId = val === 'overview' ? null : val;
          selectedObj = null;
          resetCamera(true);
          syncSystemButtons();
          renderDossier();
        });
      });
    }

    // Controls
    const btnPlay = document.getElementById('btn-starmap-play');
    const btnSpeed = document.getElementById('btn-starmap-speed');
    const btnOrbits = document.getElementById('btn-starmap-orbits');
    const btnLabels = document.getElementById('btn-starmap-labels');
    const btnReset = document.getElementById('btn-starmap-reset');

    if (btnPlay) btnPlay.addEventListener('click', function () {
      playing = !playing;
      if (playing && selectedObj?.body) resetCamera(true);
      btnPlay.textContent = playing ? '[ PAUSE ]' : '[ PLAY ]';
    });
    if (btnSpeed) btnSpeed.addEventListener('click', function () {
      timeSpeed = timeSpeed === 1 ? 4 : (timeSpeed === 4 ? 12 : 1);
      btnSpeed.textContent = 'SPEED: ' + timeSpeed + '×';
    });
    if (btnOrbits) btnOrbits.addEventListener('click', function () {
      showOrbits = !showOrbits;
      btnOrbits.classList.toggle('active', showOrbits);
    });
    if (btnLabels) btnLabels.addEventListener('click', function () {
      showLabels = !showLabels;
      btnLabels.classList.toggle('active', showLabels);
    });
    if (btnReset) btnReset.addEventListener('click', function () {
      resetCamera(true);
    });

    // Wheel zoom
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      targetZoom = Math.max(0.6, Math.min(3.2, targetZoom * factor));
    }, { passive: false });

    // Pointer drag & mobile pinch-to-zoom
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId);
      if (Object.keys(activePointers).length === 0) movedDuringDrag = false;
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      const ids = Object.keys(activePointers);
      if (ids.length === 1) {
        isDragging = true;
        downX=e.clientX; downY=e.clientY;
        dragStartX = e.clientX - targetCamX;
        dragStartY = e.clientY - targetCamY;
        canvas.classList.add('dragging');
      } else if (ids.length === 2) {
        isDragging = false;
        movedDuringDrag = true;
        const p1 = activePointers[ids[0]];
        const p2 = activePointers[ids[1]];
        pinchStartDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        pinchStartZoom = targetZoom;
      }
    });

    let movedDuringDrag = false;
    canvas.addEventListener('pointermove', function (e) {
      if (!activePointers[e.pointerId]) return;
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      const ids = Object.keys(activePointers);
      if (ids.length === 1 && isDragging) {
        const nx = e.clientX - dragStartX;
        const ny = e.clientY - dragStartY;
        if (Math.hypot(e.clientX-downX,e.clientY-downY) > 4) movedDuringDrag = true;
        if (!movedDuringDrag) return;
        targetCamX = nx;
        targetCamY = ny;
      } else if (ids.length === 2 && pinchStartDist > 0) {
        const p1 = activePointers[ids[0]];
        const p2 = activePointers[ids[1]];
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        targetZoom = Math.max(0.6, Math.min(3.2, pinchStartZoom * (dist / pinchStartDist)));
      }
    });

    function onPointerEnd(e) {
      const wasSingleTap = e.type === 'pointerup' && isDragging && !movedDuringDrag;
      delete activePointers[e.pointerId];
      if (Object.keys(activePointers).length === 0) {
        isDragging = false;
        canvas.classList.remove('dragging');
        if (wasSingleTap) handleCanvasTap(e.clientX, e.clientY);
        movedDuringDrag = false;
      }
    }
    canvas.addEventListener('pointerup', onPointerEnd);
    canvas.addEventListener('pointercancel', onPointerEnd);
    canvas.addEventListener('lostpointercapture', function(e){if(activePointers[e.pointerId]) onPointerEnd(e);});

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      lastFrameTime = null;
      if (!document.hidden && isActive && !orbital && !rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    });

    renderDossier();
  }

  return { init: init, setActive: setActive, resize: resize, focusLocation: focusLocation, openChapter: openChapterInBastion };
})();
