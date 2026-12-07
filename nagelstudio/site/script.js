/* Glossé Nail Studio – Scroll-Video, Lack-Tropfen, Menü, Formular */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);

  /* ---------- Header & Menü ---------- */
  const header = $('#header');
  const menuBtn = $('#menuBtn');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('#mobileMenu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Scroll-Video ---------- */
  const section = $('.pour');
  const stage = $('#stage');
  const video = $('#flow');
  const bar = $('#bar');
  const heroTop = $('#heroTop');
  const heroBottom = $('#heroBottom');
  const hint = $('#hint');
  const drips = $('#drips');
  const mobileBar = $('#bar-mobile');
  const VW = 1280, VH = 720; // Seitenverhältnis des Videos

  if (!reduce) {
    video.src = video.canPlayType('video/mp4; codecs="avc1.640028"') ? 'media/lack-flow.mp4' : 'media/lack-flow.webm';
    video.addEventListener('loadeddata', () => stage.classList.add('ready'), { once: true });
    // iOS Safari gibt Frames erst nach einem Abspielversuch frei
    const unlock = () => { video.play().then(() => video.pause()).catch(() => {}); };
    unlock();
    addEventListener('touchstart', unlock, { once: true, passive: true });
  }

  // Lack-Streifen an die tatsächliche Videoposition anlegen (Pfütze bei 32,2 % – 70 % der Videobreite)
  function placeDrips() {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    let w, left;
    if (matchMedia('(max-aspect-ratio: 4/5)').matches) {
      w = video.offsetWidth || sw * 1.5; left = (sw - w) / 2;
    } else {
      const s = Math.max(sw / VW, sh / VH); w = VW * s; left = (sw - w) / 2;
    }
    drips.style.left = (left + w * 0.322) + 'px';
    drips.style.width = (w * 0.378) + 'px';
  }

  let target = 0, current = 0, lastSeek = -1;
  function onScroll() {
    const r = section.getBoundingClientRect();
    target = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    header.classList.toggle('solid', scrollY > 40);

    // Tropfen wachsen, sobald die Seite unter dem Video weiterläuft
    const top = drips.parentElement.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * 0.75)));
    drips.querySelectorAll('span').forEach((el, i) => el.style.setProperty('--p', Math.min(1, p * (0.85 + i * 0.07)).toFixed(3)));

    // Mobile Buchungsleiste im Formular ausblenden
    const t = $('#termin').getBoundingClientRect();
    const inHero = section.getBoundingClientRect().bottom > innerHeight * 0.5;
    mobileBar.classList.toggle('hidden', inHero || (t.top < innerHeight * 0.6 && t.bottom > 0));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { placeDrips(); onScroll(); });
  placeDrips(); onScroll();

  (function tick() {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.0004) current = target;
    if (!reduce && video.duration && !video.seeking) {
      const t = current * (video.duration - 0.06);
      if (Math.abs(t - lastSeek) > 0.012) { video.currentTime = t; lastSeek = t; }
    }
    bar.style.transform = `scaleY(${current})`;
    const intro = current < 0.16;
    heroTop.classList.toggle('faded', !intro);
    heroBottom.classList.toggle('faded', !intro);
    hint.classList.toggle('faded', current < 0.82 || current > 0.995);
    requestAnimationFrame(tick);
  })();

  /* ---------- Formular ---------- */
  const form = $('#form');
  const msgs = { valueMissing: 'Bitte ausfüllen.', typeMismatch: 'Bitte eine gültige E-Mail-Adresse eingeben.' };
  const check = (el) => {
    const field = el.closest('.field');
    if (!field) return el.checkValidity();
    const err = field.querySelector('.err');
    const ok = el.checkValidity();
    field.classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    err.textContent = ok ? '' : (el.validity.valueMissing ? (el.tagName === 'SELECT' ? 'Bitte eine Behandlung wählen.' : msgs.valueMissing) : msgs.typeMismatch);
    return ok;
  };
  form.querySelectorAll('input, select').forEach((el) => el.addEventListener('blur', () => { if (el.type !== 'checkbox') check(el); }));
  form.addEventListener('submit', (e) => {
    let ok = true;
    form.querySelectorAll('.field input, .field select').forEach((el) => { if (!check(el)) ok = false; });
    const consent = $('#f-ok');
    $('#ok-err').textContent = consent.checked ? '' : 'Bitte bestätige die Einwilligung.';
    if (!consent.checked) ok = false;
    if (!ok) { e.preventDefault(); form.querySelector('[aria-invalid="true"], #f-ok:not(:checked)')?.focus(); }
  });

  // „Gutschein anfragen“ und Farbkarten füllen das Formular vor
  document.querySelectorAll('[data-topic]').forEach((a) => a.addEventListener('click', () => { $('#f-service').value = a.dataset.topic; }));
  document.querySelectorAll('[data-colour]').forEach((a) => a.addEventListener('click', () => {
    const m = $('#f-msg'); if (!m.value) m.value = `Wunschfarbe: ${a.dataset.colour}`;
  }));
})();
