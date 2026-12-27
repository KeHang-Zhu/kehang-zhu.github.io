(() => {
  const root = document.documentElement; root.classList.add('js');

  const copy = document.querySelector('.cite button');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(document.querySelector('.cite pre').textContent.trim()); copy.textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents(document.querySelector('.cite pre')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected'; }
    setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 1800);
  });

  const box = document.querySelector('.explainer'); if (!box) return;
  const video = box.querySelector('video'), tabs = [...box.querySelectorAll('.tab')], captions = [...box.querySelectorAll('.captions p')];
  const play = box.querySelector('.play'), seek = box.querySelector('input'), full = box.querySelector('.full');
  const length = +box.dataset.length, starts = tabs.map(b => +b.dataset.start), ends = [...starts.slice(1), length];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const icon = { Play: '<path d="M3 1.5v11l9.5-5.5z"/>', Pause: '<path d="M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z"/>', Replay: '<path d="M7 1a6 6 0 1 1-5.7 4.1l1.7.6A4.2 4.2 0 1 0 7 2.8V5L3.2 2 7-1z"/>' };
  let held = false, shown = -1, label = '';
  video.controls = false;

  const paint = () => {
    const t = Math.min(video.currentTime, length), now = Math.max(0, starts.filter(s => t >= s - .02).length - 1);
    if (now !== shown) {
      shown = now;
      tabs.forEach((b, i) => i === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
      captions.forEach((p, i) => p.classList.toggle('on', i === now));
    }
    tabs.forEach((b, i) => b.style.setProperty('--p', Math.max(0, Math.min(1, (t - starts[i]) / (ends[i] - starts[i]))).toFixed(4)));
    seek.value = t; seek.setAttribute('aria-valuetext', `${tabs[now].dataset.name}, ${Math.round(t)} of ${Math.round(length)} seconds`);
    const next = video.ended || t >= length - .05 ? 'Replay' : video.paused ? 'Play' : 'Pause';
    if (next !== label) { label = next; play.innerHTML = `<svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">${icon[next]}</svg>${next}`; }
  };
  const loop = () => { paint(); if (!video.paused && !video.ended) requestAnimationFrame(loop); };
  const start = () => { const p = video.play(); if (p) p.catch(paint); };

  ['play', 'playing'].forEach(e => video.addEventListener(e, loop));
  ['pause', 'ended', 'seeked', 'timeupdate', 'loadedmetadata'].forEach(e => video.addEventListener(e, paint));

  const toggle = () => {
    if (label === 'Replay') { video.currentTime = 0; held = false; start(); }
    else if (video.paused) { held = false; start(); }
    else { held = true; video.pause(); }
  };
  play.addEventListener('click', toggle);
  video.addEventListener('click', () => { if (!video.controls) toggle(); });
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    if (still.matches) { video.pause(); video.currentTime = ends[i] - .9; }
    else { video.currentTime = starts[i]; held = false; start(); }
  }));
  let resume = false;
  seek.addEventListener('pointerdown', () => { resume = !video.paused; });
  seek.addEventListener('input', () => { video.pause(); video.currentTime = +seek.value; });
  seek.addEventListener('change', () => { if (resume) start(); else held = true; resume = false; });
  full.addEventListener('click', () => {
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {}); else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    held = false; if (video.paused && label !== 'Replay') start();
  });
  document.addEventListener('fullscreenchange', () => { video.controls = document.fullscreenElement === video; });

  // play while the explainer is in view, unless the visitor paused it or prefers less motion
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
    if (still.matches || held) return;
    if (e.intersectionRatio >= .4) { if (video.paused && label !== 'Replay') start(); }
    else if (!video.paused && !document.fullscreenElement) video.pause();
  }, { threshold: [0, .4] }).observe(video);

  paint();
})();
