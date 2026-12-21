/* ==========================================================================
   WEB-CP001 // SHARED UTILITIES (DECODE EFFECT & MOBILE-SAFE TAP BINDING)
   ========================================================================== */
window.ARCHIVE_APP = window.ARCHIVE_APP || {};

window.ARCHIVE_APP.utils = (function () {
  'use strict';

  function decodeText(el, finalText) {
    if (!el) return;
    const chars = '01ABCDEF#%@&*+=-';
    const target = finalText || el.textContent;
    let frame = 0;
    const total = 14;

    clearInterval(el._decodeTimer);
    el._decodeTimer = setInterval(function () {
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ' || i < (frame / total) * target.length) {
          out += target[i];
        } else {
          out += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      el.textContent = out;
      frame++;
      if (frame > total) {
        clearInterval(el._decodeTimer);
        el.textContent = target;
      }
    }, 28);
  }

  function bindTap(el, fn) {
    if (!el) return;
    let touched = false;
    el.addEventListener('touchend', function (e) {
      touched = true;
      fn(e);
    }, { passive: false });
    el.addEventListener('click', function (e) {
      if (touched) {
        touched = false;
        return;
      }
      fn(e);
    });
  }

  return {
    decodeText: decodeText,
    bindTap: bindTap
  };
})();
