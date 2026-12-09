/* Biniyam Lemma: Index site */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- line drawings: one picture per line of the index, on a 200 × 200 grid ---------- */
  // c: line colour, tc: accent for text on the light background
  const ART = [
    { c: '#2f5bff', tc: '#2f5bff', d: '<circle cx="100" cy="72" r="32"/><path d="M36 172c6-38 32-58 64-58s58 20 64 58"/>' },        // About: a person
    { c: '#ff5a1f', tc: '#d9430b', d: '<path d="M24 172h38v-34h38v-34h38v-34h38"/><path d="M157 70V26l26 10-26 10"/>' },            // Experience: steps up to a flag
    { c: '#ffc21a', tc: '#a87700', d: '<path d="M20 138v-20c0-7 4-12 11-13l27-5 20-25h46l24 25 20 4c7 1 12 7 12 14v20"/><path d="M58 100h90M101 75v25"/><path d="M20 138h19M73 138h54M161 138h19"/><circle cx="56" cy="138" r="17"/><circle cx="144" cy="138" r="17"/>' }, // Projects: a car, for RakaCars
    { c: '#12a150', tc: '#0b7f3d', d: '<path d="M68 60 28 100l40 40"/><path d="M132 60l40 40-40 40"/><path d="M114 46 86 154"/>' }, // Skills: </>
    { c: '#e11d48', tc: '#e11d48', d: '<path d="M22 96 178 32 140 168 98 120z"/><path d="M98 120 178 32"/><path d="M98 120v40l22-22"/>' } // Contact: a paper plane
  ];
  const SVGNS = 'http://www.w3.org/2000/svg';

  const $ = s => document.querySelector(s);
  const root = document.documentElement, art = $('#art'), num = $('#num'), cap = $('#cap'), list = $('#list'), status = $('#status');
  const items = [...list.querySelectorAll('.item')];
  const rows = items.map(it => it.querySelector('.row'));
  let cur = -1, open = -1;

  function draw(i, first) {
    // the old drawing fades out (or goes at once on the first run and for reduced motion)
    art.querySelectorAll('.art-ink:not(.old)').forEach(o => {
      if (first || RM) { o.remove(); return; }
      o.classList.add('old');
      o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => o.remove();
    });
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'art-ink');
    g.style.setProperty('--lc', ART[i].c);
    g.innerHTML = ART[i].d;
    art.appendChild(g);
    // each stroke draws itself, one after another
    [...g.children].forEach((p, j) => {
      const L = Math.ceil(p.getTotalLength());
      p.style.strokeDasharray = `${L} ${L}`;
      if (RM) return;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 820, delay: (first ? 450 : 120) + j * 150, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
    });
  }

  function show(i) {
    if (i === cur || i < 0) return;
    const first = cur < 0;
    cur = i;
    draw(i, first);
    root.style.setProperty('--sc', ART[i].tc);
    num.textContent = String(i + 1).padStart(2, '0');
    cap.textContent = items[i].dataset.name;
  }

  function setHash(id) {
    try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (e) { /* sandboxed preview */ }
  }

  function setOpen(i, { scroll = true } = {}) {
    items.forEach((it, j) => {
      const on = j === i;
      rows[j].setAttribute('aria-expanded', String(on));
      it.querySelector('.panel').hidden = !on;
    });
    open = i;
    if (i < 0) { setHash(''); return; }
    show(i);
    setHash(items[i].id);
    const panel = items[i].querySelector('.panel');
    if (!RM) panel.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (scroll) {
      const top = items[i].getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .55) items[i].scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    }
  }

  /* panels start closed once the script runs; without it everything stays readable */
  items.forEach(it => { it.querySelector('.panel').hidden = true; });

  list.addEventListener('pointerover', e => { const b = e.target.closest('.row'); if (b) show(rows.indexOf(b)); });
  list.addEventListener('pointerleave', () => { if (open >= 0) show(open); });
  list.addEventListener('focusin', e => { const b = e.target.closest('.row'); if (b) show(rows.indexOf(b)); });
  list.addEventListener('click', e => {
    const b = e.target.closest('.row'); if (!b) return;
    const i = rows.indexOf(b);
    setOpen(b.getAttribute('aria-expanded') === 'true' ? -1 : i);
  });
  list.addEventListener('keydown', e => {
    const i = rows.indexOf(document.activeElement); if (i < 0) return;
    let j = -1;
    if (e.key === 'ArrowDown') j = (i + 1) % rows.length;
    else if (e.key === 'ArrowUp') j = (i - 1 + rows.length) % rows.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = rows.length - 1;
    if (j >= 0) { e.preventDefault(); rows[j].focus(); }
  });

  /* links to a section, like “Open to freelance work” → #contact */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const k = items.findIndex(it => '#' + it.id === a.getAttribute('href'));
    if (k < 0) return;
    e.preventDefault();
    setOpen(k);
    rows[k].focus({ preventScroll: true });
  });
  addEventListener('hashchange', () => {
    const k = items.findIndex(it => '#' + it.id === location.hash);
    if (k >= 0 && k !== open) setOpen(k);
  });

  /* copy the email address */
  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    const say = t => { copy.textContent = t; status.textContent = t === 'Copied' ? 'Email address copied' : ''; setTimeout(() => { copy.textContent = 'Copy'; }, 1800); };
    try { await navigator.clipboard.writeText(copy.dataset.copy); say('Copied'); }
    catch (e) { getSelection().selectAllChildren(copy.previousElementSibling); say('Selected'); }
  });

  $('#year').textContent = new Date().getFullYear();

  /* start: open the section in the address, or just draw the first picture */
  const k = items.findIndex(it => '#' + it.id === location.hash);
  if (k >= 0) setOpen(k, { scroll: false }); else show(0);
})();
