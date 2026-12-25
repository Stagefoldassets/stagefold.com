(() => {
  const film = document.querySelector('.dds-film');
  if (!film) return;
  const video = film.querySelector('video');
  const tools = film.querySelector('.dds-film-tools');
  const play = tools.querySelector('[data-play]');
  const sound = tools.querySelector('[data-sound]');
  const expand = tools.querySelector('[data-expand]');
  const phone = matchMedia('(max-width: 640px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !reduced.matches && !navigator.connection?.saveData;
  let visible = !('IntersectionObserver' in window);
  const label = (button, text) => {
    button.title = text;
    button.setAttribute('aria-label', text);
  };
  function update() {
    film.classList.toggle('playing', !video.paused);
    film.classList.toggle('sound', !video.muted);
    label(play, video.paused ? 'Play video' : 'Pause video');
    label(sound, video.muted ? 'Turn sound on' : 'Mute video');
    label(expand, document.fullscreenElement === film ? 'Exit full screen' : 'Full screen');
  }
  let request = 0;
  function indicateBlocked(value) {
    film.classList.toggle('blocked', value);
  }
  function sync() {
    const id = ++request;
    if (wanted && visible && !document.hidden) {
      // Start with the soundtrack. If the browser requires a gesture for audio,
      // keep the visual playing and offer a single tap to replay with sound.
      video.play().catch(error => {
        if (id !== request || error.name !== 'NotAllowedError' || video.muted) return update();
        video.muted = true;
        indicateBlocked(true);
        update();
        video.play().catch(update);
      });
    } else video.pause();
    update();
  }
  function poster() {
    video.poster = '/promo/dds-promo-' + (phone.matches ? 'tall' : 'wide') + '.jpg';
  }
  poster();
  video.controls = false;
  video.muted = false;
  tools.hidden = false;
  function toggle() { wanted = video.paused; sync(); }
  video.addEventListener('click', () => {
    if (film.classList.contains('blocked')) sound.click();
    else toggle();
  });
  play.addEventListener('click', toggle);
  sound.addEventListener('click', () => {
    indicateBlocked(false);
    video.muted = !video.muted;
    if (!video.muted) {
      if (video.readyState) video.currentTime = 0;
      wanted = true;
      sync();
    }
    update();
  });
  expand.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === film) await document.exitFullscreen();
      else if (film.requestFullscreen) await film.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else window.open(video.currentSrc || video.poster.replace('.jpg','.mp4'), '_blank', 'noopener');
    } catch {
      video.controls = true;
      tools.hidden = true;
    }
  });
  for (const event of ['play','pause','volumechange']) video.addEventListener(event, update);
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('visibilitychange', sync);
  phone.addEventListener('change', () => { poster(); video.load(); sync(); });
  reduced.addEventListener('change', () => { if (reduced.matches) { wanted = false; sync(); } });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      sync();
    }, {threshold:0.15}).observe(film);
  }
  video.addEventListener('error', () => {
    video.controls = true;
    tools.hidden = true;
  });
  sync();
})();
