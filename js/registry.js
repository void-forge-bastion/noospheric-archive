/* ==========================================================================
   WEB-CP002-B3 // CANON REGISTRY RENDERER (PERSONNEL, FACTIONS, TIMELINE)
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.registry = (function () {
  'use strict';

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderPersonnel(container) {
    const data = (window.ARCHIVE_PERSONNEL && window.ARCHIVE_PERSONNEL.entries) || [];
    container.innerHTML = data.map(function (p) {
      return '<div class="reg-card">' +
        '<div class="reg-card-head"><span class="reg-id">' + esc(p.id) + '</span><span class="reg-status">' + esc(p.status) + '</span></div>' +
        '<div class="reg-title">' + esc(p.name) + '</div>' +
        '<div class="reg-meta">' + esc(p.faction) + ' // ' + esc(p.role) + '</div>' +
        '<div class="reg-body">' + esc(p.summary) + '</div>' +
      '</div>';
    }).join('');
  }

  function renderFactions(container) {
    const data = (window.ARCHIVE_FACTIONS && window.ARCHIVE_FACTIONS.entries) || [];
    container.innerHTML = data.map(function (f) {
      return '<div class="reg-card">' +
        '<div class="reg-card-head"><span class="reg-id">' + esc(f.id) + '</span><span class="reg-status">' + esc(f.alignment) + '</span></div>' +
        '<div class="reg-title">' + esc(f.name) + '</div>' +
        '<div class="reg-meta">' + esc(f.domain) + ' // ' + esc(f.strength) + '</div>' +
        '<div class="reg-body">' + esc(f.summary) + '</div>' +
      '</div>';
    }).join('');
  }

  function renderTimeline(container) {
    const data = (window.ARCHIVE_TIMELINE && window.ARCHIVE_TIMELINE.events) || [];
    container.innerHTML = data.map(function (e) {
      return '<div class="reg-card timeline-card">' +
        '<div class="reg-card-head"><span class="reg-id">' + esc(e.date) + '</span><span class="reg-status">' + esc(e.chronicle) + '</span></div>' +
        '<div class="reg-title">' + esc(e.title) + '</div>' +
        '<div class="reg-meta">' + esc(e.location) + '</div>' +
        '<div class="reg-body">' + esc(e.summary) + '</div>' +
      '</div>';
    }).join('');
  }

  function init() {
    const panel = document.getElementById('registry-panel');
    const content = document.getElementById('registry-content');
    const tabs = document.querySelectorAll('.registry-tab-btn');
    if (!panel || !content || !tabs.length) return;

    function selectTab(key) {
      tabs.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-reg') === key);
      });
      if (key === 'personnel') renderPersonnel(content);
      else if (key === 'factions') renderFactions(content);
      else if (key === 'timeline') renderTimeline(content);
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectTab(btn.getAttribute('data-reg'));
      });
    });

    selectTab('personnel');
  }

  return { init: init };
})();
