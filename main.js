(function () {
  var body = document.body;
  body.classList.remove('no-js');
  body.classList.add('js');

  /* ---------- ふわっと表示 ---------- */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- カウントダウン（?now=2026-12-05T10:00 で確認可） ---------- */
  var START = new Date('2026-12-04T20:00:00+09:00').getTime();
  var END = new Date('2026-12-11T01:59:59+09:00').getTime();
  var q = (location.search.match(/now=([^&]+)/) || [])[1];
  var offset = q ? new Date(decodeURIComponent(q) + (/[+Z]/.test(q) ? '' : '+09:00')).getTime() - Date.now() : 0;
  var stateEl = document.querySelector('[data-cd-state]');
  var numEl = document.querySelector('[data-cd-n]');
  var miniEl = document.querySelector('[data-cd-mini]');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parts(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  }
  function tick() {
    var now = Date.now() + offset;
    var target, label;
    if (now < START) { target = START; label = 'スタートまで'; }
    else if (now < END) { target = END; label = '開催中！ 終了まで'; }
    else { target = null; label = '楽天スーパーSALEは終了しました'; }
    if (stateEl) stateEl.textContent = label;
    if (!target) {
      if (numEl) numEl.innerHTML = '';
      if (miniEl) miniEl.textContent = 'ご来店ありがとうございました';
      return;
    }
    var p = parts(target - now);
    if (numEl) {
      numEl.innerHTML = '<b>' + p.d + '</b>日<b>' + pad(p.h) + '</b>時間<b>' + pad(p.m) + '</b>分<b>' + pad(p.s) + '</b>秒';
    }
    if (miniEl) {
      miniEl.innerHTML = (now < START ? 'スタートまで ' : '終了まで ') + '<b>' + p.d + '</b>日<b>' + pad(p.h) + '</b>時間<b>' + pad(p.m) + '</b>分';
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- PC：読んでいる場所に合わせて左のテーブルの商品を入れ替える ---------- */
  var figs = {};
  document.querySelectorAll('.st-fig').forEach(function (f) { figs[f.getAttribute('data-key')] = f; });
  var navs = document.querySelectorAll('[data-nav]');
  var current = 'hero';

  function show(key) {
    if (!figs[key] || key === current) return;
    figs[current].classList.remove('on');
    figs[key].classList.add('on');
    current = key;
  }
  function markNav(id) {
    navs.forEach(function (a) { a.classList.toggle('cur', a.getAttribute('data-nav') === id); });
  }

  var stages = Array.prototype.slice.call(document.querySelectorAll('[data-stage]'));
  var areas = { sale: document.getElementById('sale'), lineup: document.getElementById('lineup'), otoku: document.getElementById('otoku') };
  var pds = document.querySelector('.pds');

  function onScroll() {
    var line = window.innerHeight * 0.45;
    var key = 'hero';
    // 画面の中ほどにある一番内側の data-stage を採用
    for (var i = 0; i < stages.length; i++) {
      var r = stages[i].getBoundingClientRect();
      if (r.top <= line && r.bottom > line) key = stages[i].getAttribute('data-stage');
    }
    show(key);

    var nav = '';
    if (inView(areas.sale, line)) nav = 'sale';
    else if (inView(areas.lineup, line) || inView(pds, line)) nav = 'lineup';
    else if (inView(areas.otoku, line)) nav = 'otoku';
    markNav(nav);

    bnav.classList.toggle('on', window.scrollY > window.innerHeight * 0.6);
  }
  function inView(el, line) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top <= line && r.bottom > line;
  }

  var bnav = document.querySelector('.bnav');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
