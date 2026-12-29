/* BL COMPANY v2.1 preview — interactions (3분 자가진단 모달 / 퀵바 / 메뉴 하이라이트) */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     3분 자가진단 modal
     --------------------------------------------------------------------- */
  var modal = document.getElementById('quizModal');
  var dialog = modal ? modal.querySelector('.modal-dialog') : null;
  var step = document.getElementById('quizStep');
  var result = document.getElementById('quizResult');
  var checks = Array.prototype.slice.call(document.querySelectorAll('.quiz-check'));
  var submit = document.getElementById('quizSubmit');
  var reset = document.getElementById('quizReset');
  var scoreNum = document.getElementById('quizScoreNum');
  var isOpen = false;
  var lastFocus = null;

  function openQuiz(trigger) {
    if (!modal) return;
    lastFocus = trigger || document.activeElement;
    step.hidden = false;
    result.hidden = true;
    modal.hidden = false;
    isOpen = true;
    document.body.style.overflow = 'hidden';
    if (dialog) dialog.scrollTop = 0;
    var closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeQuiz() {
    if (!modal || !isOpen) return;
    modal.hidden = true;
    isOpen = false;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    lastFocus = null;
  }

  document.querySelectorAll('[data-quiz-open]').forEach(function (el) {
    el.addEventListener('click', function () { openQuiz(el); });
  });

  if (modal) {
    modal.querySelectorAll('[data-modal-close]').forEach(function (el) {
      el.addEventListener('click', closeQuiz);
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeQuiz(); return; }
      if (e.key !== 'Tab') return;
      var f = modal.querySelectorAll('.modal-dialog button, .modal-dialog a[href], .modal-dialog input');
      var visible = [];
      for (var i = 0; i < f.length; i++) {
        if (f[i].offsetParent !== null) visible.push(f[i]);
      }
      if (!visible.length) return;
      var first = visible[0], last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) closeQuiz();
  });

  if (submit) {
    submit.addEventListener('click', function () {
      var score = checks.filter(function (c) { return c.checked; }).length;
      if (scoreNum) scoreNum.textContent = String(score);
      step.hidden = true;
      result.hidden = false;
      if (dialog) dialog.scrollTop = 0;
      var firstBtn = result.querySelector('.btn');
      if (firstBtn) firstBtn.focus();
    });
  }
  if (reset) {
    reset.addEventListener('click', function () {
      checks.forEach(function (c) { c.checked = false; });
      result.hidden = true;
      step.hidden = false;
      if (dialog) dialog.scrollTop = 0;
      var closeBtn = modal ? modal.querySelector('.modal-close') : null;
      if (closeBtn) closeBtn.focus();
    });
  }

  /* ---------------------------------------------------------------------
     Quick bar "위로"
     --------------------------------------------------------------------- */
  var quickTop = document.getElementById('quickTop');
  if (quickTop) {
    quickTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------------------
     GNB active section highlight
     --------------------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]'));
  var targets = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function markActive() {
    var y = window.scrollY + 140;
    var current = -1;
    for (var i = 0; i < targets.length; i++) {
      if (targets[i] && targets[i].offsetTop <= y) current = i;
    }
    navLinks.forEach(function (a, n) { a.classList.toggle('is-active', n === current); });
  }
  window.addEventListener('scroll', markActive, { passive: true });
  markActive();

  /* ---------------------------------------------------------------------
     PC tel: 링크 — Windows "앱 선택" 팝업 대신 번호 복사 + 토스트 안내
     (모바일 터치 기기는 기존처럼 tel: 바로 연결)
     --------------------------------------------------------------------- */
  var TEL_LABELS = { '0261050044': '02-6105-0044', '05042307344': '050-4230-7344' };
  var isTouchMobile = (function () {
    try {
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    } catch (err) {}
    return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
  })();

  var telToast = null;
  var telToastTimer = null;
  function getTelToast() {
    if (telToast) return telToast;
    telToast = document.createElement('div');
    telToast.className = 'tel-toast';
    telToast.setAttribute('role', 'status');
    telToast.setAttribute('aria-live', 'polite');
    telToast.innerHTML = '<svg aria-hidden="true"><use href="#i-phone"/></svg><span></span>';
    document.body.appendChild(telToast);
    return telToast;
  }
  function showTelToast(message) {
    var el = getTelToast();
    el.querySelector('span').textContent = message;
    el.classList.add('is-show');
    clearTimeout(telToastTimer);
    telToastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 3000);
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyTel(text) {
    try {
      if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text)['catch'](function () { legacyCopy(text); });
      }
    } catch (err) {}
    legacyCopy(text);
    return Promise.resolve();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a[href^="tel:"]') : null;
    if (!a || isTouchMobile) return;
    e.preventDefault();
    var digits = (a.getAttribute('href') || '').replace(/^tel:/i, '').replace(/[^0-9+]/g, '');
    var display = TEL_LABELS[digits] || digits;
    copyTel(display);
    if (digits === '05042307344') {
      showTelToast('팩스 050-4230-7344 복사됐습니다.');
    } else {
      showTelToast('대표번호 02-6105-0044 복사됐습니다. 휴대폰으로 바로 연결하세요.');
    }
  });

})();
