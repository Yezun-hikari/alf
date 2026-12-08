(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const store = {
    get() { try { return localStorage.getItem('alfi-theme'); } catch { return null; } },
    set(v) { try { localStorage.setItem('alfi-theme', v); } catch { /* private mode: theme just won't persist */ } },
  };

  /* ── theme: "flash" on = light mode ── */
  const flash = document.querySelector('.flash');
  const flashState = flash.querySelector('.flash__state');

  const paint = (theme) => {
    const on = theme === 'light';
    root.dataset.theme = on ? 'light' : 'dark';
    flash.setAttribute('aria-pressed', String(on));
    flashState.textContent = on ? 'on' : 'off';
    themeMeta.content = on ? '#efefec' : '#050606';
  };
  paint(root.dataset.theme);

  flash.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    paint(next);
    store.set(next);
    if (!reduced && next === 'light') {
      document.body.classList.remove('is-flashing');
      void document.body.offsetWidth; // restart the animation
      document.body.classList.add('is-flashing');
    }
  });

  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    const saved = store.get();
    if (saved !== 'light' && saved !== 'dark') paint(e.matches ? 'light' : 'dark');
  });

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

  /* ── copy email ── */
  const copy = document.querySelector('.copy');
  const status = document.querySelector('.copy__status');
  let timer = 0;
  copy.addEventListener('click', async () => {
    const addr = copy.dataset.copy;
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(addr);
      copy.textContent = 'copied';
      status.textContent = 'email copied';
    } catch {
      // clipboard blocked: select the address so it can be copied by hand
      const mail = document.querySelector('.contact__mail');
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
