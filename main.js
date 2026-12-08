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
