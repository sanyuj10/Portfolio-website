(() => {
  const cursor = document.getElementById('lavender-cursor');
  if (!cursor) return;

  const desktop = matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const interactive = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [role="button"], [role="link"], [role="option"], [onclick], [contenteditable="true"]';
  let active = false;
  let frame = 0;
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;

  function paint() {
    cursor.style.transform = `translate3d(${x - 3}px, ${y - 3}px, 0)`;
  }

  function update() {
    frame = 0;
    const dx = targetX - x;
    const dy = targetY - y;
    const distance = Math.hypot(dx, dy);
    if (reducedMotion.matches || distance < .2) {
      x = targetX;
      y = targetY;
    } else {
      const lag = Math.min(distance * .34, 5);
      x = targetX - dx * lag / distance;
      y = targetY - dy * lag / distance;
      frame = requestAnimationFrame(update);
    }
    paint();
  }

  function hide() {
    active = false;
    cursor.hidden = true;
    cursor.classList.remove('is-pressed', 'is-interactive');
    document.documentElement.classList.remove('lavender-cursor-active');
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function track(event) {
    if (!desktop.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }
    targetX = event.clientX;
    targetY = event.clientY;
    cursor.classList.toggle('is-interactive', event.target instanceof Element && Boolean(event.target.closest(interactive)));
    if (!active) {
      x = targetX;
      y = targetY;
      paint();
      active = true;
      cursor.hidden = false;
      document.documentElement.classList.add('lavender-cursor-active');
    }
    if (event.buttons === 0) cursor.classList.remove('is-pressed');
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('pointermove', track, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') hide();
    else if (active && event.button === 0 && cursor.classList.contains('is-interactive')) {
      cursor.classList.add('is-pressed');
    }
  }, { passive: true });
  window.addEventListener('pointerup', () => cursor.classList.remove('is-pressed'), { passive: true });
  window.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hide();
  });
  desktop.addEventListener('change', hide);
})();
