/* Tanvi Joshi — shared case study behaviour:
   the cycling project number, the "On this page" menu, back to top,
   looping screen recordings, and the app tabs (data from window.APP_TABS). */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Project number cycles like the homepage greeting: Hindi, Arabic, English */
  var num = document.querySelector('.num b[data-n]');
  if (num && !reduce) {
    var n = parseInt(num.getAttribute('data-n'), 10);
    var hi = '०१२३४५६७८९', ar = '٠١٢٣٤٥٦٧٨٩';
    var pad = (n < 10 ? '0' : '') + n;
    var forms = [
      { t: pad.replace(/\d/g, function (d) { return hi[d]; }), lang: 'hi' },
      { t: pad.replace(/\d/g, function (d) { return ar[d]; }), lang: 'ar' },
      { t: pad, lang: 'en' }
    ];
    var i = 0;
    setInterval(function () { i = (i + 1) % 3; num.textContent = forms[i].t; num.lang = forms[i].lang; }, 2600);
  }

  /* "On this page": built from every section with data-toc, highlights where you are */
  var secs = [].slice.call(document.querySelectorAll('section[data-toc]'));
  var tocNav = document.querySelector('.toc nav');
  var links = [];
  if (tocNav) {
    secs.forEach(function (s) {
      var a = document.createElement('a');
      a.href = '#' + s.id; a.textContent = s.getAttribute('data-toc');
      tocNav.appendChild(a); links.push(a);
    });
  }
  var fab = document.querySelector('.fab');
  function spy() {
    var cur = 0;
    secs.forEach(function (s, k) { if (s.getBoundingClientRect().top <= 160) cur = k; });
    var doc = document.scrollingElement || document.documentElement;
    if (doc.scrollTop + window.innerHeight >= doc.scrollHeight - 4) cur = secs.length - 1;
    links.forEach(function (a, k) { if (k === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    if (fab) {
      var on = doc.scrollTop > 700;
      fab.classList.toggle('on', on);
      fab.tabIndex = on ? 0 : -1;
      fab.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  /* Screen recordings: load and play only when on screen; reduced motion gets controls instead */
  function prep(v) {
    v.muted = true; v.loop = true; v.playsInline = true;
    if (reduce) { v.controls = true; v.preload = 'metadata'; return; }
  }
  var loops = [].slice.call(document.querySelectorAll('video.loop'));
  loops.forEach(prep);
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '200px 0px' });
    loops.forEach(function (v) { io.observe(v); });
  }

  /* App tabs */
  var T = window.APP_TABS, box = document.querySelector('[data-app]');
  if (T && box) {
    var vid = box.querySelector('video');
    var pic = box.querySelector('.dv img');   /* some case studies show still screens instead of recordings */
    var copy = box.querySelector('.tab-copy');
    var btns = [].slice.call(box.querySelectorAll('.tab'));
    function show(id) {
      var c = T[id];
      box.querySelector('.tabs').classList.remove('hint');
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tab') === id ? 'true' : 'false'); });
      if (vid) {
        vid.poster = c.poster; vid.src = c.vid; vid.setAttribute('aria-label', c.alt);
        if (!reduce) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
      } else if (pic) {
        pic.src = c.img; pic.alt = c.alt;
        var fr = pic.parentNode; fr.classList.remove('swap'); void fr.offsetWidth; fr.classList.add('swap');
      }
      copy.querySelector('h3').textContent = c.title;
      copy.querySelector('.body-copy').textContent = c.body;
      copy.querySelector('.why p:first-child').textContent = c.whyLabel;
      copy.querySelector('.why p + p').textContent = c.why;
      copy.classList.remove('swap'); void copy.offsetWidth; copy.classList.add('swap');
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); }); });
    /* Left and right arrow keys move between tabs */
    box.querySelector('.tabs').addEventListener('keydown', function (e) {
      var k = btns.indexOf(document.activeElement);
      if (k < 0 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault();
      var j = (k + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length;
      btns[j].focus(); show(btns[j].getAttribute('data-tab'));
    });
  }
})();
