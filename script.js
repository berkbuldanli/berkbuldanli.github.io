// ===== Theme toggle (works on any page with a .theme-toggle) =====
(function () {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const root = document.documentElement;

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  // Sync ARIA with whatever the inline head script already set
  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(next);
    const box = btn.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => apply(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  });
})();

// ===== Company logos: fall back to a text wordmark if the image is missing =====
(function () {
  const imgs = document.querySelectorAll('.logo-img');
  if (!imgs.length) return;
  const toWord = (img) => {
    const w = document.createElement('span');
    w.className = 'logo-word';
    w.textContent = img.getAttribute('alt') || '';
    img.replaceWith(w);
  };
  imgs.forEach((img) => {
    img.addEventListener('error', () => toWord(img));
    // Handle images that already failed before this script ran.
    if (img.complete && img.naturalWidth === 0) toWord(img);
  });
})();

// ===== Mobile menu toggle =====
(function () {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('nav-menu');
  if (!nav || !toggle || !menu) return;

  function closeMenu() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      toggle.focus();
    }
  });
})();

// ===== Header shadow on scroll =====
(function () {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// ===== Reveal on scroll =====
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el) => observer.observe(el));
})();

// ===== Scrollspy: highlight the active nav link =====
(function () {
  const menu = document.getElementById('nav-menu');
  if (!menu) return;
  const navLinks = Array.from(menu.querySelectorAll('a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if (!sections.length) return;

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) =>
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`)
        );
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach((section) => spy.observe(section));
})();

// ===== Hero: the phone fan closes as it scrolls away =====
(function () {
  const fan = document.querySelector('.hero__phones');
  if (!fan || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const onScroll = () => {
    const start = fan.offsetTop - innerHeight * 0.25;
    const done = Math.min(1, Math.max(0, (scrollY - Math.max(0, start)) / 420));
    fan.style.setProperty('--close', done.toFixed(3));
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
})();

// ===== Hero: tap a phone at the back to bring it to the front =====
(function () {
  const fan = document.querySelector('.hero__phones');
  if (!fan) return;
  const phones = Array.from(fan.querySelectorAll('.phone'));
  const slot = (phone) => ['phone--front', 'phone--left', 'phone--right'].find((s) => phone.classList.contains(s));
  let timer;
  function label() {
    phones.forEach((phone) => {
      const front = slot(phone) === 'phone--front';
      const app = phone.querySelector('img').alt.split(':')[0];
      phone.setAttribute('aria-label', front ? app + ', at the front' : 'Bring ' + app + ' to the front');
      phone.setAttribute('aria-pressed', String(front));
    });
  }
  function bring(phone) {
    const place = slot(phone);
    if (place === 'phone--front') return;
    const front = phones.find((p) => slot(p) === 'phone--front');
    fan.classList.add('is-settled', 'is-swapping');
    void fan.offsetWidth;
    phone.classList.replace(place, 'phone--front');
    front.classList.replace('phone--front', place);
    label();
    clearTimeout(timer);
    timer = setTimeout(() => fan.classList.remove('is-swapping'), 800);
  }
  phones.forEach((phone) => {
    phone.setAttribute('role', 'button');
    phone.tabIndex = 0;
    phone.addEventListener('click', () => bring(phone));
    phone.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      bring(phone);
    });
  });
  label();
})();

// ===== Apps: one pinned phone that swipes from app to app while you scroll (wide screens) =====
(function () {
  const list = document.querySelector('.apps');
  const section = document.getElementById('projects');
  if (!list || !section) return;
  const wide = matchMedia('(min-width: 961px) and (min-height: 560px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const apps = Array.from(list.querySelectorAll('.app'));
  const colours = apps.map((app) => Array.from(app.classList).find((c) => /^app--(?!wide|third)/.test(c)));
  const screens = apps.map((app) => Array.from(app.querySelectorAll('img')));
  const before = screens.map((_, i) => screens.slice(0, i).flat().length);
  const total = screens.flat().length;
  let phone, names, track, links, current = -1, queued = false;
  let shown = null, resting = true, restTimer, last = 0;

  function build() {
    phone = document.createElement('div');
    phone.className = 'stage__phone';
    phone.innerHTML = '<div class="phone"><div class="stage__view"><div class="stage__track"></div></div></div>';
    track = phone.querySelector('.stage__track');
    screens.flat().forEach((img) => {
      const copy = img.cloneNode();
      copy.removeAttribute('loading');
      copy.removeAttribute('src');
      copy.dataset.src = img.getAttribute('src');
      copy.draggable = false;
      track.append(copy);
    });
    // Load the screens shortly before the section comes into view
    new IntersectionObserver((entries, seen) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      track.querySelectorAll('img').forEach((img) => { img.src = img.dataset.src; });
      seen.disconnect();
    }, { rootMargin: '1200px' }).observe(section);

    names = document.createElement('nav');
    names.className = 'stage__names';
    names.setAttribute('aria-label', 'Apps');
    const ul = names.appendChild(document.createElement('ul'));
    links = apps.map((app) => {
      const a = document.createElement('a');
      a.href = '#' + app.id;
      a.textContent = app.querySelector('.app__title').textContent;
      ul.appendChild(document.createElement('li')).append(a);
      return a;
    });

    // Swiping the phone moves the page to the next or previous screen
    let from = null;
    phone.addEventListener('pointerdown', (e) => { from = e.clientX; });
    addEventListener('pointerup', (e) => {
      if (from === null) return;
      const moved = e.clientX - from;
      from = null;
      if (Math.abs(moved) > 30) goTo(Math.round(position()) + (moved < 0 ? 1 : -1));
    });
  }

  // An app's first screen stays while its text is centred; a second one gets the last 30% of the scroll
  const FIRST = 0.7;
  const toScreens = (part, n) => (n < 2 ? part : part < FIRST ? part / FIRST : 1 + ((part - FIRST) / (1 - FIRST)) * (n - 1));
  const toPart = (at, n) => (n < 2 ? at : at < 1 ? at * FIRST : FIRST + ((at - 1) / (n - 1)) * (1 - FIRST));

  // Where we are, in screens: 0 is the middle of the first one, 1 the middle of the second
  function position() {
    const middle = innerHeight / 2;
    let at = 0;
    apps.forEach((app, i) => {
      const box = app.getBoundingClientRect();
      const part = Math.min(1, Math.max(0, (middle - box.top) / box.height));
      if (part > 0) at = before[i] + toScreens(part, screens[i].length);
    });
    return Math.min(total - 1, Math.max(0, at - 0.5));
  }

  function goTo(n) {
    n = Math.min(total - 1, Math.max(0, n));
    const i = before.findLastIndex((b) => b <= n);
    const box = apps[i].getBoundingClientRect();
    const part = toPart(n - before[i] + 0.5, screens[i].length);
    scrollTo({ top: scrollY + box.top + box.height * part - innerHeight / 2 });
  }

  function draw() {
    queued = false;
    if (!wide.matches) return;
    const at = position();
    const whole = Math.floor(at);
    // Rest on each screen, swipe quickly in between
    let part = Math.min(1, Math.max(0, (at - whole - 0.3) / 0.4));
    part = part * part * (3 - 2 * part);
    // Once the page stops moving, always finish on a whole screen
    const goal = resting || calm.matches ? Math.round(at) : whole + part;
    if (shown === null || calm.matches) shown = goal;
    const gap = goal - shown;
    // Catch up by time, not by frame, so slow computers settle just as fast
    const time = performance.now();
    const step = 1 - Math.exp(-Math.min(200, Math.max(8, time - last)) / 70);
    last = time;
    shown = Math.abs(gap) < 0.004 ? goal : shown + gap * step;
    if (shown !== goal) queue();
    track.style.transform = 'translateX(' + (-shown * 100) + '%)';
    // The phone turns towards the next screen as it swipes, less so when it races past several
    const turn = Math.sin((shown - Math.floor(shown)) * Math.PI) / (1 + Math.max(0, Math.abs(gap) - 1) * 2);
    phone.firstChild.style.transform = turn < 0.001 ? '' : 'rotateY(' + (-26 * turn) + 'deg) rotateZ(' + (2 * turn) + 'deg) scale(' + (1 - 0.05 * turn) + ')';

    const now = before.findLastIndex((b) => b <= Math.round(at));
    const area = list.getBoundingClientRect();
    const live = area.top < innerHeight * 0.55 && area.bottom > innerHeight * 0.45;
    section.classList.toggle('is-live', live);
    if (now === current) return;
    if (current >= 0) section.classList.remove(colours[current]);
    section.classList.add(colours[now]);
    apps.forEach((app, i) => app.classList.toggle('is-current', i === now));
    links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    current = now;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

  function arrange() {
    if (wide.matches) {
      if (!phone) build();
      list.append(phone, names);
      list.classList.add('is-stage');
      list.removeAttribute('tabindex');
      section.classList.add('section--stage');
      draw();
    } else if (phone) {
      phone.remove();
      names.remove();
      list.classList.remove('is-stage');
      list.tabIndex = 0;
      section.classList.remove('section--stage', 'is-live', ...colours);
      apps.forEach((app) => app.classList.remove('is-current'));
      current = -1;
      shown = null;
    }
  }
  arrange();
  wide.addEventListener('change', arrange);
  // Opened at an app's own address: go there again now that the layout is final
  addEventListener('load', () => {
    const fresh = (performance.getEntriesByType('navigation')[0] || {}).type === 'navigate';
    const app = apps.find((x) => '#' + x.id === location.hash);
    if (fresh && app && wide.matches) app.scrollIntoView({ behavior: 'instant' });
  });
  addEventListener('scroll', () => {
    resting = false;
    clearTimeout(restTimer);
    restTimer = setTimeout(() => { resting = true; queue(); }, 140);
    queue();
  }, { passive: true });
  addEventListener('resize', queue);
})();

// ===== Headline: the letters start out as a mess, fall into order, and dodge the pointer =====
(function () {
  const title = document.querySelector('.hero__title');
  if (!title || !title.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const text = title.textContent.trim();
  const spoken = document.createElement('span');
  spoken.className = 'sr-only';
  spoken.textContent = text;
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  text.split(/\s+/).forEach((word, i) => {
    if (i) shown.append(' ');
    const w = document.createElement('span');
    w.className = 'word';
    Array.from(word).forEach((ch) => { const l = document.createElement('i'); l.textContent = ch; w.append(l); });
    shown.append(w);
  });
  title.replaceChildren(spoken, shown);
  const letters = Array.from(shown.querySelectorAll('i'));
  const spread = Math.min(innerWidth * 0.35, 420);
  const some = (n) => (Math.random() - 0.5) * 2 * n;
  letters.forEach((l, i) => {
    // Hang in the air for a moment, then drop into place one after another
    const time = 2000 + i * 30;
    const mess = `translate(${some(spread)}px, ${some(260)}px) rotate(${some(200)}deg) scale(${0.4 + Math.random()})`;
    l.animate(
      [{ transform: mess, opacity: 0 },
       { transform: mess, opacity: 1, offset: 250 / time },
       { transform: mess, opacity: 1, offset: (700 + i * 30) / time, easing: 'cubic-bezier(0.3, 0.9, 0.25, 1)' },
       { transform: 'none', opacity: 1 }],
      { duration: time, fill: 'backwards' }
    );
  });

  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const REACH = 110;
  let spots = [], frame = 0, mouse = null;
  const state = letters.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
  const measure = () => {
    const from = title.getBoundingClientRect();
    spots = letters.map((l) => [l.offsetLeft - title.offsetLeft + l.offsetWidth / 2, l.offsetTop - title.offsetTop + l.offsetHeight / 2]);
    return from;
  };
  function step() {
    const box = title.getBoundingClientRect();
    let moving = false;
    letters.forEach((l, i) => {
      const s = state[i];
      let tx = 0, ty = 0;
      if (mouse) {
        const dx = box.left + spots[i][0] - mouse.x, dy = box.top + spots[i][1] - mouse.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < REACH) { const push = (1 - d / REACH) * 46; tx = (dx / d) * push; ty = (dy / d) * push; }
      }
      s.vx = (s.vx + (tx - s.x) * 0.14) * 0.74;
      s.vy = (s.vy + (ty - s.y) * 0.14) * 0.74;
      s.x += s.vx; s.y += s.vy;
      if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05) {
        moving = true;
        l.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${(s.x * 0.5).toFixed(2)}deg)`;
      } else l.style.transform = '';
    });
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  const hero = title.closest('.hero');
  const fan = hero.querySelector('.hero__phones');
  hero.addEventListener('pointermove', (e) => {
    if (!frame) { measure(); frame = requestAnimationFrame(step); }
    mouse = { x: e.clientX, y: e.clientY };
    fan.style.setProperty('--tilt-y', ((e.clientX / innerWidth - 0.5) * 16).toFixed(2) + 'deg');
    fan.style.setProperty('--tilt-x', ((0.5 - e.clientY / innerHeight) * 12).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', () => {
    mouse = null;
    if (!frame) frame = requestAnimationFrame(step);
    fan.style.removeProperty('--tilt-y');
    fan.style.removeProperty('--tilt-x');
  });
})();

// ===== Hamish =====
(function () {
  const box = document.querySelector('.hamish');
  if (!box) return;
  const say = box.querySelector('.hamish__say');
  const lines = ['Moo! Pure dead brilliant!', 'Had your water today?', 'Go on, say hello to Berk.', 'Fancy a drink?'];
  let turn = 0, calmDown;
  new IntersectionObserver((entries) => box.classList.toggle('is-up', entries[0].isIntersecting), { threshold: 0.45 }).observe(box);
  addEventListener('pointermove', (e) => {
    if (!box.classList.contains('is-up')) return;
    const r = box.querySelector('svg').getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.45);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
    box.style.setProperty('--ex', ((dx / d) * 4.5 * k).toFixed(1) + 'px');
    box.style.setProperty('--ey', ((dy / d) * 4.5 * k).toFixed(1) + 'px');
    box.style.setProperty('--hx', ((dx / d) * 9 * k).toFixed(1) + 'px');
    box.style.setProperty('--hy', ((dy / d) * 5 * k).toFixed(1) + 'px');
  }, { passive: true });
  box.querySelector('button').addEventListener('click', () => {
    say.textContent = lines[turn++ % lines.length];
    clearTimeout(calmDown);
    box.classList.remove('is-glad');
    void box.offsetWidth;
    box.classList.add('is-glad');
    calmDown = setTimeout(() => box.classList.remove('is-glad'), 1600);
  });
})();
