(() => {
  const root = document.documentElement;
  /* ── theme follows the device setting, live ── */
  const light = matchMedia('(prefers-color-scheme: light)');
  const paint = () => { root.dataset.theme = light.matches ? 'light' : 'dark'; };
  paint();
  light.addEventListener('change', paint);

  /* ── beats: swap the cover for the youtube player on click ── */
  const beats = [...document.querySelectorAll('.beat[data-video]')];

  const close = (beat, focusCover) => {
    const frame = beat.querySelector('iframe');
    if (!frame) return;
    frame.remove();
    const cover = beat.querySelector('.beat__cover');
    cover.hidden = false;
    beat.querySelector('.beat__close').hidden = true;
    if (focusCover) cover.focus();
  };

  const open = (beat) => {
    beats.forEach((b) => b !== beat && close(b, false));
    const cover = beat.querySelector('.beat__cover');
    const title = beat.querySelector('.beat__title').textContent;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${beat.dataset.video}?autoplay=1&rel=0`;
    f.title = `${title} (prod. alfi)`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    beat.querySelector('.beat__media').append(f);
    cover.hidden = true;
    const closeBtn = beat.querySelector('.beat__close');
    closeBtn.hidden = false;
    closeBtn.focus();
  };

  beats.forEach((beat) => {
    beat.querySelector('.beat__cover').addEventListener('click', () => open(beat));
    beat.querySelector('.beat__close').addEventListener('click', () => close(beat, true));
  });

  /* ── motion helpers ── */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  // restart a css animation that is triggered by a class
  const replay = (el, cls) => {
    if (reduced) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };
  document.addEventListener('animationend', (e) => {
    e.target.classList.remove('is-scanning', 'is-flash');
  });

  if (!reduced && mouse) {
    /* covers tilt toward the mouse, with a moving reflection */
    document.querySelectorAll('.beat__media').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (card.querySelector('iframe')) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((x - .5) * 16).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((.5 - y) * 16).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        ['--rx', '--ry'].forEach((v) => card.style.removeProperty(v));
      });
    });

    /* the light on the chrome name follows the mouse */
    const name = document.querySelector('.hero__name');
    let raf = 0, mx = 0;
    addEventListener('pointermove', (e) => {
      mx = e.clientX;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = name.getBoundingClientRect();
        if (r.bottom < 0) return; // scrolled away
        name.style.setProperty('--lx', clamp((mx - r.left) / r.width * 100, -30, 130).toFixed(1) + '%');
      });
    }, { passive: true });

    /* the banner glow drifts toward the mouse */
    const contact = document.querySelector('.contact');
    const banner = document.querySelector('.contact__banner');
    const home = { x: 58, y: 55 };
    const pos = { ...home }, goal = { ...home };
    let loop = 0;
    const step = () => {
      pos.x += (goal.x - pos.x) * .08;
      pos.y += (goal.y - pos.y) * .08;
      banner.style.setProperty('--mx', pos.x.toFixed(2) + '%');
      banner.style.setProperty('--my', pos.y.toFixed(2) + '%');
      loop = Math.abs(goal.x - pos.x) + Math.abs(goal.y - pos.y) > .05 ? requestAnimationFrame(step) : 0;
    };
    const go = () => { if (!loop) loop = requestAnimationFrame(step); };
    contact.addEventListener('pointermove', (e) => {
      const r = contact.getBoundingClientRect();
      goal.x = home.x + ((e.clientX - r.left) / r.width - .5) * 40;
      goal.y = home.y + ((e.clientY - r.top) / r.height - .5) * 40;
      go();
    });
    contact.addEventListener('pointerleave', () => { goal.x = home.x; goal.y = home.y; go(); });
  }

  /* the small photo gets shot again: a short flash on hover or tap */
  const who = document.querySelector('.who__photo');
  who.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') replay(who, 'is-flash'); });
  who.addEventListener('pointerdown', () => replay(who, 'is-flash'));

  /* ── copy email ── */
  const mail = document.querySelector('.contact__mail');
  const copy = document.querySelector('.copy');
  const status = document.querySelector('.copy__status');
  let timer = 0;
  copy.addEventListener('click', async () => {
    const addr = copy.dataset.copy;
    clearTimeout(timer);
    replay(mail, 'is-scanning');
    try {
      await navigator.clipboard.writeText(addr);
      copy.textContent = 'copied';
      status.textContent = 'email copied';
    } catch {
      // clipboard blocked: select the address so it can be copied by hand
      const range = document.createRange();
      range.selectNodeContents(mail);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      copy.textContent = 'selected, press copy';
      status.textContent = 'email selected';
    }
    timer = setTimeout(() => { copy.textContent = 'copy email'; status.textContent = ''; }, 2500);
  });
})();
