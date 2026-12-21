/* WEB-CP003 v1.1 // PHYSICAL MOC GALLERY & LIGHTBOX CONTROLLER (NESTED SUB-UNITS) */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};
window.ARCHIVE_APP.gallery = (function () {
  'use strict';
  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function init() {
    const data = window.ARCHIVE_GALLERY || { collections: [], totalImages: 0 };
    const collections = data.collections || [];
    const tabsEl = document.getElementById('gallery-filter-tabs');
    const gridEl = document.getElementById('gallery-grid');
    const badgeEl = document.getElementById('gallery-count-badge');
    const headerEl = document.getElementById('gallery-active-header');
    let subTabsEl = document.getElementById('gallery-subfilter-tabs');
    if (!subTabsEl && tabsEl && tabsEl.parentNode) {
      subTabsEl = document.createElement('div');
      subTabsEl.id = 'gallery-subfilter-tabs';
      subTabsEl.className = 'season-filter-tabs';
      subTabsEl.style.display = 'none';
      subTabsEl.style.marginTop = '4px';
      tabsEl.parentNode.insertBefore(subTabsEl, tabsEl.nextSibling);
    }
    const lbEl = document.getElementById('gallery-lightbox'), lbImg = document.getElementById('lb-img'), lbCaption = document.getElementById('lb-caption'), lbCounter = document.getElementById('lb-counter'), lbClose = document.getElementById('lb-close'), lbPrev = document.getElementById('lb-prev'), lbNext = document.getElementById('lb-next');
    if (!tabsEl || !gridEl) return;
    let activeKey = 'all', activeSubKey = 'all', currentItems = [], lbIndex = 0;
    if (badgeEl) badgeEl.textContent = data.totalImages + ' PICT-CAPTURES // ' + collections.length + ' BAYS';
    function openLightbox(idx) {
      if (!lbEl || !currentItems.length) return;
      lbIndex = (idx + currentItems.length) % currentItems.length;
      const item = currentItems[lbIndex];
      lbImg.src = item.src; lbImg.alt = item.caption || item.filename;
      lbCaption.textContent = '[' + item.collectionTitle + '] ' + (item.caption || item.filename);
      lbCounter.textContent = (lbIndex + 1) + ' / ' + currentItems.length;
      lbEl.classList.add('open'); lbEl.setAttribute('aria-hidden', 'false');
    }
    function closeLightbox() { if (!lbEl) return; lbEl.classList.remove('open'); lbEl.setAttribute('aria-hidden', 'true'); lbImg.src = ''; }
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { openLightbox(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { openLightbox(lbIndex + 1); });
    if (lbEl) lbEl.addEventListener('click', function (e) { if (e.target === lbEl) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lbEl || !lbEl.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox(); else if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1); else if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    });
    function renderSubTabs() {
      if (!subTabsEl) return;
      const col = collections.find(function (c) { return c.key === activeKey; });
      const subs = (col && col.subcollections) || [];
      if (!subs.length) { subTabsEl.style.display = 'none'; subTabsEl.innerHTML = ''; return; }
      subTabsEl.style.display = 'flex';
      const subItems = [{ key: 'all', label: 'ALL ' + col.title + ' (' + col.count + ')' }];
      subs.forEach(function (s) { subItems.push({ key: s.key, label: s.title + ' (' + s.count + ')' }); });
      subTabsEl.innerHTML = '';
      subItems.forEach(function (f) {
        const b = document.createElement('button'); b.type = 'button';
        b.className = 'nav-btn season-pill' + (f.key === activeSubKey ? ' active' : '');
        b.textContent = f.label;
        b.addEventListener('click', function () {
          activeSubKey = f.key;
          subTabsEl.querySelectorAll('.season-pill').forEach(function (x) { x.classList.remove('active'); });
          b.classList.add('active'); renderGrid();
        });
        subTabsEl.appendChild(b);
      });
    }
    function renderGrid() {
      currentItems = [];
      const targetCols = activeKey === 'all' ? collections : collections.filter(function (c) { return c.key === activeKey; });
      let activeSubObj = null;
      if (targetCols.length === 1 && activeSubKey !== 'all') {
        activeSubObj = (targetCols[0].subcollections || []).find(function (s) { return s.key === activeSubKey; }) || null;
      }
      if (activeSubObj) {
        (activeSubObj.images || []).forEach(function (img) { currentItems.push({ src: img.src, filename: img.filename, caption: img.caption, sizeKB: img.sizeKB, collectionTitle: activeSubObj.title, faction: activeSubObj.faction }); });
      } else {
        targetCols.forEach(function (c) { (c.images || []).forEach(function (img) { currentItems.push({ src: img.src, filename: img.filename, caption: img.caption, sizeKB: img.sizeKB, collectionTitle: img.subTitle || c.title, faction: c.faction }); }); });
      }
      if (headerEl) {
        if (activeKey === 'all') headerEl.innerHTML = '<strong>ALL FORGE BAYS</strong> — Showing ' + currentItems.length + ' indexed pict-captures across ' + collections.length + ' collections.';
        else if (activeSubObj) headerEl.innerHTML = '<strong>' + esc(activeSubObj.title) + '</strong> <span style="color:var(--accent-secondary);">// ' + esc(activeSubObj.subtitle) + '</span> (' + activeSubObj.count + ' photos)';
        else if (targetCols.length === 1) headerEl.innerHTML = '<strong>' + esc(targetCols[0].title) + '</strong> <span style="color:var(--accent-secondary);">// ' + esc(targetCols[0].subtitle) + '</span> (' + targetCols[0].count + ' photos)';
      }
      if (!currentItems.length) {
        const folderHint = activeSubObj ? 'assets/gallery/' + esc(activeKey) + '/' + esc(activeSubObj.key) + '/' : (activeKey === 'all' ? 'assets/gallery/&lt;folder-name&gt;/' : 'assets/gallery/' + esc(activeKey) + '/');
        gridEl.innerHTML = '<div class="gallery-empty"><div class="gallery-empty-title">+++ NO PICT-CAPTURES INDEXED IN THIS BAY YET +++</div><p>Drop your photos (<code>.jpg</code>, <code>.png</code>, <code>.webp</code>) into <code>' + folderHint + '</code> and run:</p><pre class="gallery-cmd">python scripts/build_gallery.py</pre></div>';
        return;
      }
      gridEl.innerHTML = currentItems.map(function (item, idx) {
        return '<figure class="gallery-card" data-lb-idx="' + idx + '"><div class="gallery-thumb-wrap"><img src="' + esc(item.src) + '" alt="' + esc(item.caption) + '" loading="lazy" /></div><figcaption class="gallery-cap"><span class="gallery-cap-tag">' + esc(item.collectionTitle) + '</span><span class="gallery-cap-name">' + esc(item.caption) + '</span></figcaption></figure>';
      }).join('');
      gridEl.querySelectorAll('.gallery-card').forEach(function (card) { card.addEventListener('click', function () { openLightbox(parseInt(card.getAttribute('data-lb-idx'), 10)); }); });
    }
    const filterItems = [{ key: 'all', label: 'ALL (' + data.totalImages + ')' }];
    collections.forEach(function (c) { filterItems.push({ key: c.key, label: c.title + ' (' + c.count + ')' }); });
    tabsEl.innerHTML = '';
    filterItems.forEach(function (f) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'nav-btn season-pill' + (f.key === activeKey ? ' active' : '');
      b.textContent = f.label;
      b.addEventListener('click', function () {
        activeKey = f.key; activeSubKey = 'all';
        tabsEl.querySelectorAll('.season-pill').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active'); renderSubTabs(); renderGrid();
      });
      tabsEl.appendChild(b);
    });
    renderSubTabs(); renderGrid();
  }
  return { init: init };
})();
