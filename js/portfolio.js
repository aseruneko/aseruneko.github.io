(() => {
  const filters = document.querySelector('.filters');
  const projects = document.querySelectorAll('.projects > li');
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const selected = event.target.closest('button');
    if (!selected) return;

    const kind = selected.dataset.filter;
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', button === selected);
    }
    let count = 0;
    for (const project of projects) {
      project.hidden = kind !== 'all' && project.dataset.kind !== kind;
      if (!project.hidden) count++;
    }
    document.querySelector('#result').textContent = selected.textContent + '、' + count + '件';
  });

  const sky = document.querySelector('.sky');
  const canvas = document.querySelector('#stars');
  const ctx = canvas.getContext('2d');
  const cat = document.querySelector('.cat');
  const flight = document.querySelector('.flight');
  const meow = document.querySelector('.meow');
  const motion = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  let paused = reduced.matches;
  let inView = true;
  let frame, lastTime, elapsed = 0;
  let stars = [];

  // Fetch the original GIF only while a project is hovered or keyboard-focused.
  const previews = Array.from(document.querySelectorAll('img[data-gif]'), image => {
    const link = image.closest('a');
    const still = image.getAttribute('src');
    function update() {
      const active = link.matches(':focus-visible') || (mouse.matches && link.matches(':hover'));
      const src = active && !paused && !document.hidden ? image.dataset.gif : still;
      if (image.getAttribute('src') !== src) image.src = src;
    }
    for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
      link.addEventListener(event, update);
    }
    return update;
  });

  // Draw at low resolution so the star edges line up with the pixel art.
  const accents = [
    [.05, .36, '#ffda73'], [.18, .20, '#c7a2ff'], [.42, .24, '#fff4be'],
    [.51, .49, '#aa99ff'], [.56, .72, '#ffdf82'], [.70, .16, '#99c6ff'],
    [.86, .72, '#ffe09b'], [.96, .51, '#f5a9ef'], [.32, .82, '#dfa6ff']
  ];

  function resize() {
    const scale = sky.clientWidth > 800 ? 2.5 : 2;
    canvas.width = Math.round(sky.clientWidth / scale);
    canvas.height = Math.round(sky.clientHeight / scale);
    const density = Math.round(canvas.width * canvas.height / 960);
    stars = Array.from({ length: density }, () => ({
      x: Math.floor(Math.random() * canvas.width),
      y: Math.floor(Math.random() * canvas.height * .92),
      phase: Math.random() * Math.PI * 2
    }));
    draw();
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (const star of stars) {
      ctx.fillStyle = star.phase > 3 ? '#aecaff' : '#fcdfff';
      ctx.globalAlpha = .48 + .34 * Math.sin(elapsed * 1.8 + star.phase);
      ctx.fillRect(star.x, star.y, 1, 1);
    }

    accents.forEach(([x, y, color], i) => {
      const pulse = Math.sin(elapsed * 2.3 + i * 7);
      const size = pulse > .45 ? 3 : 2;
      const cx = Math.round(w * x);
      const cy = Math.round(h * y);
      ctx.fillStyle = color;
      ctx.globalAlpha = .83 + .17 * pulse;
      ctx.fillRect(cx, cy - size, 1, size * 2 + 1);
      ctx.fillRect(cx - size, cy, size * 2 + 1, 1);
      if (size === 3) ctx.fillRect(cx - 1, cy - 1, 3, 3);
    });

    // Each shooting star crosses a short stretch of sky, then goes dark.
    for (const [x, y, offset] of [[.39,.05,1], [.99,.48,4], [.12,.49,6.5]]) {
      const t = (elapsed + offset) % 8;
      if (t > 1.3) continue;
      for (let j = 0; j < 27; j++) {
        ctx.globalAlpha = Math.sin(Math.PI * t / 1.3) * (1 - j / 27);
        ctx.fillStyle = j < 3 ? '#fffcd5' : '#b89dff';
        ctx.fillRect(Math.floor(w*x - t*65 + j), Math.floor(h*y + t*32 - j/2), 1, 1);
      }
    }
  }

  function tick(now) {
    if (!lastTime || now - lastTime >= 50) {
      if (lastTime) elapsed += (now - lastTime) / 1000;
      lastTime = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    previews.forEach(update => update());
    if (paused) {
      flight.style.removeProperty('--dx');
      flight.style.removeProperty('--dy');
    }
    root.classList.toggle('paused', paused);
    root.classList.toggle('playing', !paused);
    motion.title = paused ? 'アニメーションを再生' : 'アニメーションを停止';
    motion.setAttribute('aria-label', motion.title);
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(tick);
    if (paused) cat.getAnimations().forEach(animation => animation.cancel());
  }

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', syncMotion);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(sky);
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    syncMotion();
  });
  motion.hidden = false;
  motion.addEventListener('click', () => {
    paused = !paused;
    syncMotion();
  });
  syncMotion();

  sky.addEventListener('pointermove', event => {
    if (paused || !mouse.matches || event.pointerType !== 'mouse') return;
    const rect = sky.getBoundingClientRect();
    flight.style.setProperty('--dx', ((event.clientX / rect.width - .5) * 32) + 'px');
    flight.style.setProperty('--dy', (((event.clientY - rect.top) / rect.height - .5) * 32) + 'px');
  });
  sky.addEventListener('pointerleave', () => {
    flight.style.removeProperty('--dx');
    flight.style.removeProperty('--dy');
  });

  const calls = ['にゃーん！', '無重力だにゃ', 'おさかな発見！', 'にゃっ！'];
  let nextCall = 0;
  let hideCall;
  cat.disabled = false;
  cat.addEventListener('click', () => {
    clearTimeout(hideCall);
    meow.textContent = calls[nextCall++ % calls.length];
    hideCall = setTimeout(() => { meow.textContent = ''; }, 1600);
    if (!paused) {
      cat.getAnimations().forEach(animation => animation.cancel());
      cat.animate([
        { transform: 'translate(0,0)' },
        { transform: 'translate(4%,3%) rotate(-7deg)', offset: .2 },
        { transform: 'translate(-9%,-7%) rotate(9deg)', offset: .5 },
        { transform: 'translate(0,0)' }
      ], { duration: 760, easing: 'ease-in-out' });
    }
  });
})();
