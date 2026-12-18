const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sin = Math.sin;
const layers = [];

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function createCanvas(canvas, render, maxWidth) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const layer = { canvas, context, render, maxWidth, visible: false, needsPaint: true };
  layers.push(layer);
  new ResizeObserver(() => {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(1, maxWidth / bounds.width);
    canvas.width = Math.max(1, Math.round(bounds.width * scale));
    canvas.height = Math.max(1, Math.round(bounds.height * scale));
    layer.needsPaint = true;
    queueFrame();
  }).observe(canvas);
  visibility.observe(canvas);
}

const motionTargets = [];
const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const layer = layers.find(item => item.canvas === entry.target);
    const target = motionTargets.find(item => item.host === entry.target);
    if (layer) layer.visible = entry.isIntersecting;
    if (target) {
      target.visible = entry.isIntersecting;
      target.host.classList.toggle('motion-paused', !entry.isIntersecting);
    }
  }
  queueFrame();
}, { rootMargin: '80px' });

function makeEdge(canvas, index) {
  const reverse = canvas.classList.contains('reverse-edge');
  let paper = [249, 248, 245];
  if (canvas.classList.contains('contact-edge') || canvas.classList.contains('credentials-exit')) paper = [233, 235, 255];
  else if (canvas.classList.contains('footer-edge')) paper = [248, 246, 242];
  else if (reverse || canvas.classList.contains('projects-exit')) paper = [255, 255, 255];
  if (canvas.classList.contains('hero-edge')) paper = [9, 10, 15];
  const dark = [8, 8, 8];
  let frameData;
  let noise;

  createCanvas(canvas, (context, width, height, time, scroll) => {
    if (!frameData || frameData.width !== width || frameData.height !== height) {
      frameData = context.createImageData(width, height);
      const random = randomGenerator(413 + index);
      noise = Uint8Array.from({ length: width * height }, () => random() * 256);
    }
    const pixels = frameData.data;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const ripple = .52 + .085 * sin(u * 18 + scroll * 2 + time * .62)
        + .036 * sin(u * 48 - time * .37) + .017 * sin(u * 117 + scroll);
      for (let y = 0; y < height; y++) {
        const v = reverse ? 1 - y / height : y / height;
        const darkness = .5 + (v - ripple) * 2.7;
        const pixel = y * width + x;
        const color = noise[pixel] < darkness * 256 ? dark : paper;
        pixels.set(color, pixel * 4);
        pixels[pixel * 4 + 3] = 255;
      }
    }
    context.putImageData(frameData, 0, 0);
  }, 1360);
}

function addCloud(canvas) {
  const random = randomGenerator(223);
  const count = matchMedia('(max-width: 650px)').matches ? 550 : 1150;
  const particles = Array.from({ length: count }, () => ({
    u: random(), v: random() + random() - 1, phase: random() * 6.28,
    size: .38 + random() * 1.18, alpha: .18 + random() * .66
  }));
  createCanvas(canvas, (context, width, height, time, scroll) => {
    context.clearRect(0, 0, width, height);
    for (const { u, v, phase, size, alpha } of particles) {
      const x = width * (.08 + .88 * u + .012 * sin(time * .55 + phase));
      const amplitude = (.17 + .11 * sin(u * Math.PI)) * v;
      const y = height * (.51 + amplitude + .135 * sin(u * 8 + time * .31 + v * 2.3)
        + scroll * .077 + .012 * sin(time * .7 + phase));
      context.globalAlpha = alpha * Math.pow(sin(Math.PI * u), .95);
      context.fillStyle = size > 1.1 ? '#7484ff' : '#243bff';
      context.fillRect(x, y, size * 1.1, size * 1.1);
    }
    context.globalAlpha = 1;
  }, 1000);
}

function addParallax(host, selector, strength) {
  const element = host.querySelector(selector);
  const target = { host, element, strength, visible: false, x: 0, y: 0, goalX: 0, goalY: 0 };
  motionTargets.push(target);
  visibility.observe(host);
  host.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const bounds = host.getBoundingClientRect();
    target.goalX = (event.clientX - bounds.left) / bounds.width - .5;
    target.goalY = (event.clientY - bounds.top) / bounds.height - .5;
    queueFrame();
  }, { passive: true });
  host.addEventListener('pointerleave', () => {
    target.goalX = 0;
    target.goalY = 0;
    queueFrame();
  });
}

function prepareHeading(heading) {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const segments = [];
  while (walker.nextNode()) segments.push(walker.currentNode);
  let index = 0;
  for (const segment of segments) {
    const fragment = document.createDocumentFragment();
    for (const part of segment.textContent.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        fragment.append(part);
        continue;
      }
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'word';
      inner.className = 'word-inner';
      inner.style.setProperty('--index', index++);
      inner.textContent = part;
      outer.append(inner);
      fragment.append(outer);
    }
    segment.replaceWith(fragment);
  }
  heading.classList.add('motion-heading');
}

let frame;
let previousPaint = -Infinity;
function queueFrame() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(update);
}

function update(now) {
  frame = 0;
  const still = reducedMotion.matches;
  const viewport = window.innerHeight;
  const time = still ? 0 : now / 1000;
  if (still || now - previousPaint >= 34) {
    for (const layer of layers) {
      if (!layer.needsPaint && (!layer.visible || still)) continue;
      const bounds = layer.canvas.getBoundingClientRect();
      const scroll = still ? 0 : Math.max(-1, Math.min(1, 1 - (bounds.top + bounds.height / 2) * 2 / viewport));
      layer.render(layer.context, layer.canvas.width, layer.canvas.height, time, scroll);
      layer.needsPaint = false;
    }
    previousPaint = now;
  }
  for (const target of motionTargets) {
    if (!target.visible || still) continue;
    const bounds = target.host.getBoundingClientRect();
    const progress = Math.max(-1, Math.min(1, (viewport / 2 - bounds.top - bounds.height / 2) / viewport));
    target.x += (target.goalX - target.x) * .09;
    target.y += (target.goalY - target.y) * .09;
    target.host.style.setProperty('--parallax', `${progress * target.strength}px`);
    target.element.style.setProperty('--mx', `${target.x * 27}px`);
    target.element.style.setProperty('--my', `${target.y * 21}px`);
    target.element.style.setProperty('--rx', `${-target.y * 8}deg`);
    target.element.style.setProperty('--ry', `${target.x * 10}deg`);
  }
  if (!still && (layers.some(layer => layer.visible) || motionTargets.some(target => target.visible))) queueFrame();
}

document.querySelectorAll('.dissolve').forEach(makeEdge);
addCloud(document.querySelector('.cloud'));
const headings = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('in-view');
    headings.unobserve(entry.target);
  }
}, { threshold: .18 });
document.querySelectorAll('h1, h2').forEach(heading => {
  prepareHeading(heading);
  headings.observe(heading);
});
document.querySelectorAll('.credentials-grid, .about-portrait').forEach(element => headings.observe(element));
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('motion-paused', document.hidden);
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else queueFrame();
});
reducedMotion.addEventListener('change', () => {
  for (const layer of layers) layer.needsPaint = true;
  queueFrame();
});
queueFrame();
