/* Tanvi Joshi — shared behaviour for every page: the eye cursor, Ask TJ and the email menu */
(function () {
  var root = (document.currentScript && document.currentScript.src || '').replace(/assets\/js\/site\.js.*$/, '');

  /* ---------------- The eye cursor ---------------- */
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) {
    var cur = document.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<b></b>';
    document.body.appendChild(cur);
    document.documentElement.classList.add('has-cursor');
    window.addEventListener('mousemove', function (e) {
      cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      cur.classList.add('on');
    });
    window.addEventListener('mouseover', function (e) {
      var hot = !!(e.target.closest && e.target.closest('a,button,input,label,[tabindex]'));
      cur.classList.toggle('hot', hot);
    });
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) cur.classList.remove('on'); });
  }

  /* ---------------- Ask TJ ---------------- */
  var A = {
    role: 'Full-time product design roles, from March 2027, when she graduates. UX-heavy product work is her sweet spot, and she’d love to grow toward product management too.',
    process: 'She starts by watching what people do, not just what they say. Interior design taught her that. Then she turns a vague brief into one clear problem, maps the whole journey, and prototypes early so people can react to something real.',
    hhs: 'HHS Kentucky Lobby. She was project manager and design lead for 14 designers at SCADpro, working for Deloitte, and designed one service across an app, kiosks and the lobby itself. The service is projected to cut citizen wait times by 35%, and Deloitte plans to implement parts of it, depending on funding.',
    dnt: 'Do Nthg. is a wellness app for students who feel guilty resting. She was UI/UX lead and built the prototype. It won Indigo Gold and an IDA Honorable Mention.',
    nest: 'A conceptual redesign of the Google Nest thermostat and app, with a team of six at SCAD. She designed how the wall device and the app work as one system.',
    bg: 'She grew up in Dubai, studied interior design in Mumbai, co-founded a food brand called Food Post in 2023, and is now finishing her MFA in UX Design at SCAD in Savannah.',
    fun: 'She cooks, does yoga and Pilates, dances, hikes and keeps a lot of plants alive. She also has a golden retriever named Leo. Some friends call her TJ Maxx.',
    contact: 'Email joshitan27@gmail.com or find her on LinkedIn. She’d love to hear from you.'
  };
  var rules = [
    ['contact', /(email|contact|reach|linkedin|talk|hire her)/],
    ['role', /(role|job|looking|available|open to|hire|full.?time|pm|product manag)/],
    ['process', /(process|approach|how (do|does) she|start|method|research)/],
    ['hhs', /(hhs|deloitte|kentucky|lobby|proud|best|lead)/],
    ['dnt', /(do ?n(o)?thg|nothing|award|ida|wellness|student)/],
    ['nest', /(nest|thermostat|google|energy)/],
    ['bg', /(where|from|background|dubai|mumbai|savannah|scad|interior|food post|grew)/],
    ['fun', /(fun|hobb|dog|leo|outside|free time|cook|yoga|maxx)/]
  ];
  var Q = ['What role is she looking for?', 'How does she approach a project?', 'What’s she most proud of?', 'Where is she from?', 'What does she do for fun?'];

  function answer(q) {
    var s = (q || '').toLowerCase();
    for (var i = 0; i < rules.length; i++) { if (rules[i][1].test(s)) return A[rules[i][0]]; }
    return 'I don’t know that one yet. Tanvi would love to answer it herself: joshitan27@gmail.com.';
  }

  var wrap = document.createElement('div');
  wrap.innerHTML =
    '<div class="ask-nudge" hidden>Questions about Tanvi? I’m her little elephant. Ask away.</div>' +
    '<section class="ask-panel" role="dialog" aria-label="Ask TJ" hidden>' +
      '<div class="ask-head"><img src="' + root + 'assets/img/tj-logo.png" alt="">' +
        '<div><p>Ask TJ</p><p>Answers about Tanvi, in her own words</p></div>' +
        '<button type="button" class="dotbtn ask-close" aria-label="Close"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14"><path d="M3 3 L11 11 M11 3 L3 11" stroke="#1D1D1F" stroke-width="1.6" stroke-linecap="round"/></svg></button></div>' +
      '<div class="ask-log" aria-live="polite"></div>' +
      '<form class="ask-form"><label class="sr" for="tj-ask">Ask a question about Tanvi</label>' +
        '<input id="tj-ask" type="text" placeholder="Ask about her work, process, or Leo…" autocomplete="off">' +
        '<button type="submit" aria-label="Send"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 8 H12 M8.5 4.5 L12 8 L8.5 11.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>' +
    '</section>' +
    '<button type="button" class="ask-btn" aria-expanded="false" aria-label="Ask TJ, a chatbot about Tanvi"><img src="' + root + 'assets/img/tj-elephant-white.png" alt=""><span>Ask TJ</span></button>';
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

  var nudge = document.querySelector('.ask-nudge');
  var panel = document.querySelector('.ask-panel');
  var btn = document.querySelector('.ask-btn');
  var log = panel.querySelector('.ask-log');
  var form = panel.querySelector('.ask-form');
  var input = panel.querySelector('#tj-ask');
  var chips = document.createElement('div');
  chips.className = 'chips';

  function add(who, text) {
    var p = document.createElement('p');
    p.className = 'msg ' + who;
    p.textContent = text;
    log.insertBefore(p, chips);
    log.scrollTop = log.scrollHeight;
  }
  Q.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = q;
    b.addEventListener('click', function () { ask(q); });
    chips.appendChild(b);
  });
  log.appendChild(chips);
  add('bot', 'नमस्ते! مرحبا! I’m TJ, Tanvi’s little elephant. Ask me about her work, how she designs, or what she’s looking for next.');

  var timer;
  function ask(q) {
    if (!q || !q.trim()) return;
    add('me', q.trim());
    input.value = '';
    var t = document.createElement('p');
    t.className = 'msg bot typing';
    t.setAttribute('aria-label', 'TJ is typing');
    t.innerHTML = '<span></span><span></span><span></span>';
    log.insertBefore(t, chips);
    log.scrollTop = log.scrollHeight;
    clearTimeout(timer);
    timer = setTimeout(function () { t.remove(); add('bot', answer(q)); }, 750);
  }

  function setOpen(open) {
    panel.hidden = !open;
    nudge.hidden = true;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('span').textContent = open ? 'Close' : 'Ask TJ';
    if (open) { log.scrollTop = log.scrollHeight; }
  }
  btn.addEventListener('click', function () { setOpen(panel.hidden); });
  panel.querySelector('.ask-close').addEventListener('click', function () { setOpen(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });

  /* The little "ask away" nudge appears once, a few seconds in */
  if (document.body.hasAttribute('data-nudge')) {
    setTimeout(function () { if (panel.hidden) nudge.hidden = false; }, 3200);
    nudge.addEventListener('click', function () { setOpen(true); });
  }
  /* ---------------- Email links: copy the address or open an email app ----------------
     Every mailto link on the site opens this small menu instead of jumping straight to a mail app.
     Without JavaScript the links still work as plain email links. */
  var mm = document.createElement('div');
  mm.className = 'mm'; mm.id = 'mail-menu'; mm.hidden = true;
  mm.setAttribute('role', 'menu'); mm.setAttribute('aria-label', 'Email Tanvi');
  var ICON = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#1D1D1F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  mm.innerHTML =
    '<button type="button" class="mm-opt mm-copy" role="menuitem"><svg ' + ICON + '><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>' +
    '<span><span class="mm-t">Copy email</span><span class="mm-s"></span></span></button>' +
    '<a class="mm-opt mm-open" role="menuitem"><svg ' + ICON + '><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>' +
    '<span><span class="mm-t">Open your email app</span><span class="mm-s">Starts a new message to me</span></span></a>';
  document.body.appendChild(mm);
  var mmCopyT = mm.querySelector('.mm-copy .mm-t'), mmAddr = mm.querySelector('.mm-copy .mm-s'), mmOpen = mm.querySelector('.mm-open');
  var mmFrom = null, mmEmail = '';

  function mmClose(back) {
    if (mm.hidden) return;
    mm.hidden = true;
    if (mmFrom) { mmFrom.setAttribute('aria-expanded', 'false'); if (back) mmFrom.focus(); }
    mmFrom = null;
  }
  function mmShow(link) {
    var href = link.getAttribute('href');
    mmEmail = decodeURIComponent(href.replace(/^mailto:/i, '').split('?')[0]);
    mmAddr.textContent = mmEmail; mmCopyT.textContent = 'Copy email';
    mmOpen.href = 'mailto:' + mmEmail + '?subject=' + encodeURIComponent('Hi Tanvi');
    if (mmFrom && mmFrom !== link) mmFrom.setAttribute('aria-expanded', 'false');
    mmFrom = link; link.setAttribute('aria-expanded', 'true'); link.setAttribute('aria-controls', 'mail-menu');
    mm.hidden = false;
    /* sit under the link, or above it when there is no room below (the footer) */
    var r = link.getBoundingClientRect(), w = mm.offsetWidth, h = mm.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), vw - w - 12);
    var top = (r.bottom + 8 + h <= vh - 12) ? r.bottom + 8 : Math.max(12, r.top - 8 - h);
    mm.style.left = left + 'px'; mm.style.top = top + 'px';
    mm.querySelector('.mm-copy').focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (a && !mm.contains(a) && !a.closest('.ml-card')) {
      e.preventDefault();
      if (mmFrom === a && !mm.hidden) mmClose(false); else mmShow(a);
      return;
    }
    if (!mm.hidden && !mm.contains(e.target)) mmClose(false);
  });
  mmOpen.addEventListener('click', function () { setTimeout(function () { mmClose(false); }, 50); });
  mm.querySelector('.mm-copy').addEventListener('click', function () {
    var ok = function () { mmCopyT.textContent = 'Copied ✓'; };
    var fallback = function () {
      try {
        var t = document.createElement('textarea'); t.value = mmEmail; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); var done = document.execCommand('copy'); document.body.removeChild(t);
        mmCopyT.textContent = done ? 'Copied ✓' : 'Press ⌘C / Ctrl+C to copy';
      } catch (err) { mmCopyT.textContent = 'Press ⌘C / Ctrl+C to copy'; }
    };
    try { navigator.clipboard ? navigator.clipboard.writeText(mmEmail).then(ok, fallback) : fallback(); } catch (err) { fallback(); }
  });
  document.addEventListener('keydown', function (e) {
    if (mm.hidden) return;
    if (e.key === 'Escape') { mmClose(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      var opts = [].slice.call(mm.querySelectorAll('.mm-opt')), k = opts.indexOf(document.activeElement);
      opts[(k + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
    }
    if (e.key === 'Tab' && !mm.contains(document.activeElement)) mmClose(false);
  });
  window.addEventListener('scroll', function () { mmClose(false); }, { passive: true });
  window.addEventListener('resize', function () { mmClose(false); });
})();
