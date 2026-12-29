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

})();
