(() => {
  const root = document.documentElement;
  root.classList.add('js');

  /* ── theme: "flash" on = light mode ── */
  const btn = document.querySelector('.flash');
  const label = btn.querySelector('.flash__label b');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const paint = (theme) => {
    root.dataset.theme = theme;
    const on = theme === 'light';
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'switch to dark mode' : 'switch to light mode');
    label.textContent = on ? 'on' : 'off';
  };
  paint(root.dataset.theme);

  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('alfi-theme', next);
    if (!reduced && next === 'light') {
      document.body.classList.remove('is-flashing');
      void document.body.offsetWidth; // restart animation
      document.body.classList.add('is-flashing');
    }
    paint(next);
  });

  // follow the OS until the visitor picks one
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!localStorage.getItem('alfi-theme')) paint(e.matches ? 'light' : 'dark');
  });

  /* ── tracks: load the youtube player only on click ── */
  document.querySelectorAll('.track[data-video]').forEach((track) => {
    const play = track.querySelector('.track__play');
    const slot = track.querySelector('.track__player');
    const text = play.querySelector('.track__play-label');
    const title = track.querySelector('.track__title').textContent;

    play.addEventListener('click', () => {
      document.querySelector('.peek')?.classList.remove('is-on');
      const open = play.getAttribute('aria-expanded') === 'true';
      if (open) {
        slot.replaceChildren();
        slot.hidden = true;
        play.setAttribute('aria-expanded', 'false');
        text.textContent = 'play';
        return;
      }
      // close any other open player
      document.querySelectorAll('.track__play[aria-expanded="true"]').forEach((b) => b.click());

      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${track.dataset.video}?autoplay=1&rel=0&modestbranding=1`;
      f.title = `${title} (prod. alfi)`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.loading = 'lazy';
      slot.append(f);
      slot.hidden = false;
      play.setAttribute('aria-expanded', 'true');
      text.textContent = 'stop';
    });
  });

  /* ── cover art peeking at the cursor ── */
  const peek = document.querySelector('.peek');
  if (peek && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, raf = 0;
    const move = () => { peek.style.left = x + 'px'; peek.style.top = y + 'px'; raf = 0; };
    document.querySelectorAll('.track[data-cover]').forEach((t) => {
      t.addEventListener('mouseenter', () => {
        if (t.querySelector('iframe')) return;
        peek.src = t.dataset.cover;
        peek.classList.add('is-on');
      });
      t.addEventListener('mouseleave', () => peek.classList.remove('is-on'));
      t.addEventListener('mousemove', (e) => {
        x = e.clientX + 150; y = e.clientY;
        if (t.querySelector('iframe')) peek.classList.remove('is-on');
        if (!raf) raf = requestAnimationFrame(move);
      });
    });
  }

  /* ── copy email ── */
  const copy = document.querySelector('.copy');
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      copy.textContent = 'copied ✝';
    } catch {
      copy.textContent = copy.dataset.copy;
    }
    setTimeout(() => (copy.textContent = 'copy address'), 2200);
  });

  /* ── reveal on scroll ── */
  const els = document.querySelectorAll('.sec-head, .track, .who__body > *, .linklist li, .contact__lead, .contact__mail');
  els.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));

  document.querySelector('.year').textContent = new Date().getFullYear();
})();
