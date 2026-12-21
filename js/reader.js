/* ==========================================================================
   WEB-CP002-B2 // MODULAR LAZY-LOADING READER (OFFLINE & ONLINE SAFE)
   + SEASON FILTER TABS + SEASON-SPECIFIC TITAN REGISTRY
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.reader = (function () {
  'use strict';

  const chapterCache = {};
  const pendingCallbacks = {};

  // Global JSONP-style callback invoked by dynamically loaded data/lore/**/*.js
  window.ARCHIVE_LOAD_CHAPTER = function (id, data) {
    chapterCache[id] = data;
    if (pendingCallbacks[id]) {
      const cbs = pendingCallbacks[id];
      delete pendingCallbacks[id];
      cbs.forEach(function (fn) { fn(null, data); });
    }
  };

  function fetchChapterModule(entry, callback) {
    if (chapterCache[entry.id]) {
      callback(null, chapterCache[entry.id]);
      return;
    }
    if (pendingCallbacks[entry.id]) {
      pendingCallbacks[entry.id].push(callback);
      return;
    }
    pendingCallbacks[entry.id] = [callback];

    const script = document.createElement('script');
    script.src = entry.path;
    script.async = true;
    script.onerror = function () {
      const cbs = pendingCallbacks[entry.id] || [];
      delete pendingCallbacks[entry.id];
      cbs.forEach(function (fn) { fn(new Error('Failed to load ' + entry.path)); });
    };
    document.head.appendChild(script);
  }

  function init() {
    const manifest = window.ARCHIVE_MANIFEST || { chapters: [] };
    const allChapters = manifest.chapters || [];
    const titansRegistry = window.ARCHIVE_TITANS || { eras: {} };

    const chapterListEl = document.getElementById('chapter-list');
    const chapterCountEl = document.getElementById('chapter-count');
    const seasonTabsEl = document.getElementById('season-filter-tabs');
    const readerMeta = document.getElementById('reader-meta');
    const readerBody = document.getElementById('reader-body');
    const titanTbody = document.getElementById('titan-roster-body');
    const titanEraTabsEl = document.getElementById('titan-era-tabs');
    const titanEraBadgeEl = document.getElementById('titan-era-badge');
    const btnPrev = document.getElementById('btn-prev-chapter');
    const btnNext = document.getElementById('btn-next-chapter');
    const progressLabel = document.getElementById('chapter-progress-label');

    let activeSeasonFilter = 'all';
    let visibleChapters = allChapters.slice();
    let currentGlobalIdx = 0;
    let readerFontSize = 17;

    // Subtab switcher (Reader vs Roster)
    document.querySelectorAll('[data-subtab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-subtab');
        document.querySelectorAll('[data-subtab]').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        document.querySelectorAll('.subtab-panel').forEach(function (p) {
          p.style.display = p.id === target ? 'block' : 'none';
        });
      });
    });

    function loadChapterByGlobalIndex(idx, shouldScroll) {
      if (idx < 0 || idx >= allChapters.length) return;
      currentGlobalIdx = idx;
      const entry = allChapters[idx];

      if (readerMeta) readerMeta.textContent = 'DECRYPTING DATA-SLATE: ' + entry.id + '...';
      if (readerBody) {
        readerBody.innerHTML = '<p class="loading-slate">+++ RETRIEVING ' + entry.id + ' FROM NOOSPHERIC VAULT +++</p>';
      }

      document.querySelectorAll('.chapter-item').forEach(function (item) {
        item.classList.toggle('active', item.getAttribute('data-chapter') === entry.id);
      });

      if (btnPrev) btnPrev.disabled = (idx === 0);
      if (btnNext) btnNext.disabled = (idx === allChapters.length - 1);
      if (progressLabel) {
        progressLabel.textContent = 'DATA-SLATE ' + (idx + 1) + ' / ' + allChapters.length;
      }

      fetchChapterModule(entry, function (err, ch) {
        // Guard against stale async callbacks if user clicked another chapter quickly
        if (allChapters[currentGlobalIdx].id !== entry.id) return;

        if (err || !ch) {
          if (readerMeta) readerMeta.textContent = 'ERROR // UNABLE TO LOAD ' + entry.id;
          if (readerBody) {
            readerBody.innerHTML = '<div class="prose-quote">+++ TRANSMISSION FAULT: Could not load ' + entry.path + ' +++</div>';
          }
          return;
        }

        if (readerMeta) {
          readerMeta.textContent = ch.meta + ' // ' + (ch.wordCount || 0) + ' WORDS';
        }
        const warnBanner = ch.contentWarning
          ? '<div class="mature-banner">[' + ch.contentWarning + '] UNREDACTED ARCHIVE RECORD — CONTAINS MATURE / GRIMDARK THEMES</div>'
          : '';
        if (readerBody) {
          readerBody.innerHTML = warnBanner + '<h2>' + ch.title + '</h2>' + ch.html;
        }

        if (shouldScroll) {
          const readerPanel = document.getElementById('reader-panel-top');
          if (readerPanel) readerPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    function renderChapterSidebar() {
      if (!chapterListEl) return;
      visibleChapters = activeSeasonFilter === 'all'
        ? allChapters
        : allChapters.filter(function (c) { return c.seasonKey === activeSeasonFilter; });

      chapterListEl.innerHTML = '';
      if (chapterCountEl) {
        chapterCountEl.textContent = String(visibleChapters.length).padStart(2, '0');
      }

      let lastArc = '';
      visibleChapters.forEach(function (ch) {
        if (ch.arc !== lastArc) {
          lastArc = ch.arc;
          const header = document.createElement('div');
          header.className = 'arc-group-header';
          header.textContent = ch.arc;
          chapterListEl.appendChild(header);
        }

        const globalIdx = allChapters.findIndex(function (x) { return x.id === ch.id; });
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chapter-item' + (globalIdx === currentGlobalIdx ? ' active' : '');
        btn.setAttribute('data-chapter', ch.id);
        const warnTag = ch.contentWarning ? ' <span class="cw-tag">18+</span>' : '';
        btn.innerHTML = '<small>' + ch.id + warnTag + '</small>' + ch.label;
        btn.addEventListener('click', function () {
          loadChapterByGlobalIndex(globalIdx, true);
        });
        chapterListEl.appendChild(btn);
      });
    }

    // Build Season Filter Tabs
    if (seasonTabsEl && allChapters.length > 0) {
      const filters = [
        { key: 'all', label: 'ALL (' + allChapters.length + ')' }
      ];
      (manifest.seasons || []).forEach(function (s) {
        filters.push({ key: s.key, label: s.label.replace('SEASON ', 'SS') + ' (' + s.count + ')' });
      });

      seasonTabsEl.innerHTML = '';
      filters.forEach(function (f) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nav-btn season-pill' + (f.key === activeSeasonFilter ? ' active' : '');
        b.textContent = f.label;
        b.addEventListener('click', function () {
          activeSeasonFilter = f.key;
          seasonTabsEl.querySelectorAll('.season-pill').forEach(function (x) {
            x.classList.remove('active');
          });
          b.classList.add('active');
          renderChapterSidebar();
        });
        seasonTabsEl.appendChild(b);
      });
    }

    if (allChapters.length > 0) {
      renderChapterSidebar();
      loadChapterByGlobalIndex(0, false);
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        loadChapterByGlobalIndex(currentGlobalIdx - 1, true);
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', function () {
        loadChapterByGlobalIndex(currentGlobalIdx + 1, true);
      });
    }

    // Font size controls
    const btnInc = document.getElementById('btn-font-inc');
    const btnDec = document.getElementById('btn-font-dec');
    if (btnInc) {
      btnInc.addEventListener('click', function () {
        readerFontSize = Math.min(24, readerFontSize + 1);
        document.documentElement.style.setProperty('--reader-size', readerFontSize + 'px');
      });
    }
    if (btnDec) {
      btnDec.addEventListener('click', function () {
        readerFontSize = Math.max(13, readerFontSize - 1);
        document.documentElement.style.setProperty('--reader-size', readerFontSize + 'px');
      });
    }

    // Season-Specific Titan Roster Renderer
    function renderTitanEra(eraKey) {
      const era = titansRegistry.eras && titansRegistry.eras[eraKey];
      if (!era || !titanTbody) return;
      if (titanEraBadgeEl) titanEraBadgeEl.textContent = era.badge;
      titanTbody.innerHTML = '';
      era.titans.forEach(function (t) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td><strong>' + t.designation + '</strong><br><small style="color:var(--accent-secondary)">' + t.faction + '</small></td>' +
          '<td>' + t.titanClass + '<br><small style="color:var(--text-dim)">' + t.scale + '</small></td>' +
          '<td>' + t.loadout + '</td>' +
          '<td>' + t.crew + '</td>' +
          '<td><span class="badge ' + (t.badgeClass || '') + '">' + t.status + '</span><br><small style="color:var(--text-dim)">' + t.source + '</small></td>';
        titanTbody.appendChild(tr);
      });
    }

    if (titanEraTabsEl && titansRegistry.eras) {
      const eraKeys = Object.keys(titansRegistry.eras);
      titanEraTabsEl.innerHTML = '';
      eraKeys.forEach(function (k) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'nav-btn' + (k === 'ss2' ? ' active' : '');
        b.textContent = '[ ' + titansRegistry.eras[k].label + ' ]';
        b.addEventListener('click', function () {
          titanEraTabsEl.querySelectorAll('button').forEach(function (x) {
            x.classList.remove('active');
          });
          b.classList.add('active');
          renderTitanEra(k);
        });
        titanEraTabsEl.appendChild(b);
      });
      renderTitanEra(titansRegistry.eras.ss2 ? 'ss2' : eraKeys[0]);
    }
  }

  return { init: init };
})();
