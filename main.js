(() => {
  const root = document.documentElement;
  /* ── theme follows the device setting, live ── */
  const light = matchMedia('(prefers-color-scheme: light)');
  const paint = () => { root.dataset.theme = light.matches ? 'light' : 'dark'; };
  paint();
  light.addEventListener('change', paint);

  /* ── beats: own audio player on each cover ── */
  const beats = [...document.querySelectorAll('.beat[data-title]')];
  const fmt = (t) => {
    if (!isFinite(t)) return '0:00';
    const m = Math.floor(t / 60), sec = Math.floor(t % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  beats.forEach((beat) => {
    const audio = beat.querySelector('audio');
    const btn = beat.querySelector('.player__btn');
    const bar = beat.querySelector('.player__bar');
    const time = beat.querySelector('.player__time');
    const title = beat.dataset.title;
    let seeking = false;

    const show = () => {
      if (beat.classList.contains('is-error')) return;
      const d = audio.duration, t = audio.currentTime;
      const p = d ? t / d : 0;
      if (!seeking) bar.value = Math.round(p * 1000);
      bar.style.setProperty('--p', (bar.value / 10) + '%');
      bar.setAttribute('aria-valuetext', `${fmt(t)} of ${fmt(d)}`);
      time.textContent = d ? `${fmt(t)} / ${fmt(d)}` : fmt(t);
    };

    const toggle = () => {
      if (beat.classList.contains('is-error')) return;
      if (audio.paused) {
        beats.forEach((b) => { if (b !== beat) b.querySelector('audio').pause(); });
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    };

    btn.addEventListener('click', toggle);
    beat.querySelector('.beat__img').addEventListener('click', toggle);

    audio.addEventListener('play', () => {
      beat.classList.add('is-playing', 'is-started');
      btn.setAttribute('aria-label', `pause ${title}`);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title, artist: 'prod. alfi',
          artwork: [{ src: beat.querySelector('.beat__img').src, sizes: '300x300', type: 'image/jpeg' }],
        });
      }
    });
    audio.addEventListener('pause', () => {
      beat.classList.remove('is-playing');
      if (beat.classList.contains('is-error')) return;
      btn.setAttribute('aria-label', `play ${title}`);
    });
    audio.addEventListener('ended', () => { audio.currentTime = 0; show(); });
    audio.addEventListener('timeupdate', show);
    audio.addEventListener('loadedmetadata', show);
    audio.addEventListener('error', () => {
      beat.classList.add('is-error');
      beat.classList.remove('is-playing');
      btn.setAttribute('aria-label', `${title} not available`);
      time.textContent = '–';
    });

    // arrow keys jump 5 seconds
    bar.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!dir || !audio.duration) return;
      e.preventDefault();
      audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + dir * 5));
      show();
    });
    // seeking with the bar (mouse or touch)
    bar.addEventListener('input', () => {
      seeking = true;
      bar.style.setProperty('--p', (bar.value / 10) + '%');
      if (audio.duration) time.textContent = `${fmt(bar.value / 1000 * audio.duration)} / ${fmt(audio.duration)}`;
    });
    bar.addEventListener('change', () => {
      seeking = false;
      if (audio.readyState === 0) audio.load();
      const jump = () => { audio.currentTime = bar.value / 1000 * audio.duration; show(); };
      if (audio.duration) jump(); else audio.addEventListener('loadedmetadata', jump, { once: true });
    });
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
        if (e.target.closest('.player')) { card.dispatchEvent(new Event('pointerleave')); return; }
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
