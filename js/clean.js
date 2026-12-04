const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const data = { sessions: load('bt-sessions'), reports: load('bt-reports') };

function list(selector, key, format) {
  $(selector).replaceChildren(...data[key].map((item, i) => {
    const li = document.createElement('li');
    const remove = Object.assign(document.createElement('button'), { textContent: 'Remove' });
    remove.onclick = () => { data[key].splice(i, 1); save(`bt-${key}`, data[key]); render(); };
    li.append(Object.assign(document.createElement('span'), { textContent: format(item) }), remove);
    return li;
  }));
}
function render() {
  list('#session-list', 'sessions', (s) => `${s.date}, ${s.start} to ${s.end}, ${s.spot} ${s.nickname} ${s.notes}`);
  list('#report-list', 'reports', (r) => `${r.category} at ${r.place}`);
  $('#session-total').textContent = data.sessions.length;
  $('#report-total').textContent = data.reports.length;
}
function connect(form, key) {
  $(form).addEventListener('submit', (e) => {
    e.preventDefault();
    data[key].push(Object.fromEntries(new FormData(e.target)));
    save(`bt-${key}`, data[key]);
    e.target.reset();
    render();
  });
}
connect('#session-form', 'sessions');
connect('#pollution-form', 'reports');
$('#start-session').addEventListener('click', () => $('#sessions').scrollIntoView({ behavior: 'smooth' }));
render();

// ===== THE CRACK: after a few calm seconds the screen breaks around a small black hole =====
// Click the black hole (or Tab to it and press Enter) to fall through to final.html.
(() => {
  const CRACK_DELAY = 4000; // calm time before the glass breaks (ms)
  const HOLE_X = 0.8;       // impact point, share of the window width
  const HOLE_Y = 0.68;      // impact point, share of the window height
  const DESTINATION = 'final.html';
  const NS = 'http://www.w3.org/2000/svg';

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const view = () => ({ w: document.documentElement.clientWidth, h: document.documentElement.clientHeight });
  const impact = () => {
    const { w, h } = view();
    return { x: Math.round(w * HOLE_X), y: Math.round(h * HOLE_Y) };
  };
  const reach = (x, y) => {
    const { w, h } = view();
    return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  };

  // Seeded random numbers: the glass breaks the same way every time
  let seed = 1;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

  const glass = document.createElementNS(NS, 'svg');
  glass.setAttribute('class', 'glass');
  glass.setAttribute('aria-hidden', 'true');

  const hole = document.createElement('button');
  hole.type = 'button';
  hole.className = 'black-hole';
  hole.setAttribute('aria-label', 'Step into the black hole');
  hole.innerHTML = '<span class="lens"></span><span class="disk"></span><span class="core"></span>'
    + '<span class="disk front"></span><span class="hint" aria-hidden="true">Step inside</span>';

  // Where a crack line crosses the circle of radius r around the impact
  function along(ray, r) {
    for (let i = 1; i < ray.length; i++) {
      const [x1, y1, r1] = ray[i - 1];
      const [x2, y2, r2] = ray[i];
      if (r2 >= r) {
        const k = (r - r1) / (r2 - r1);
        return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k];
      }
    }
    return null;
  }

  function draw() {
    seed = 20261204;
    const { w, h } = view();
    const { x: cx, y: cy } = impact();
    const far = reach(cx, cy);
    const RAYS = 14;
    const rays = [];
    const segments = []; // [path, stroke width]

    // Main cracks running out from the impact, thinner as they go
    for (let i = 0; i < RAYS; i++) {
      let angle = (i / RAYS) * Math.PI * 2 + (rand() - 0.5) * 0.3;
      const length = far * (0.2 + rand() * 0.45);
      const ray = [[cx, cy, 0]];
      let r = 0;
      while (r < length) {
        r = Math.min(length, r + 16 + rand() * 40);
        angle += (rand() - 0.5) * 0.16;
        ray.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, r]);
      }
      rays.push(ray);
      for (let j = 1; j < ray.length; j++) {
        const fade = 1 - ray[j][2] / length;
        segments.push([`M${pt(ray[j - 1])}L${pt(ray[j])}`, 0.5 + 2 * fade]);
        // Short side cracks
        if (j > 1 && j < ray.length - 1 && rand() < 0.22) {
          let a = angle + (rand() < 0.5 ? -1 : 1) * (0.45 + rand() * 0.4);
          let p = ray[j];
          const steps = 2 + Math.floor(rand() * 2);
          for (let s = 0; s < steps; s++) {
            const len = 10 + rand() * 22;
            const q = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len];
            segments.push([`M${pt(p)}L${pt(q)}`, Math.max(0.4, (0.3 + 1.4 * fade) * (1 - s / steps))]);
            p = q;
            a += (rand() - 0.5) * 0.3;
          }
        }
      }
    }

    // Ring cracks close to the impact, and a few loose shards between them
    const rings = [44, 82, 132];
    let shards = '';
    rays.forEach((ray, i) => {
      const next = rays[(i + 1) % RAYS];
      rings.forEach((R, k) => {
        const a = along(ray, R);
        const b = along(next, R);
        if (!a || !b || rand() < 0.25) return;
        const pull = 0.88 + rand() * 0.1;
        const m = [cx + ((a[0] + b[0]) / 2 - cx) * pull, cy + ((a[1] + b[1]) / 2 - cy) * pull];
        segments.push([`M${pt(a)}L${pt(m)}L${pt(b)}`, 1.4 - k * 0.3]);
        const R2 = rings[k + 1];
        if (!R2 || rand() < 0.45) return;
        const a2 = along(ray, R2);
        const b2 = along(next, R2);
        if (!a2 || !b2) return;
        const dx = (a[0] + b2[0]) / 2 - cx;
        const dy = (a[1] + b2[1]) / 2 - cy;
        const len = Math.hypot(dx, dy) || 1;
        const shift = 1 + rand() * 2.2;
        const tone = rand() < 0.5 ? 'light' : 'dark';
        shards += `<polygon class="shard ${tone}" points="${pt(a)} ${pt(a2)} ${pt(b2)} ${pt(b)}"`
          + ` transform="translate(${(dx / len * shift).toFixed(2)} ${(dy / len * shift).toFixed(2)})"/>`;
      });
    });

    const paths = (scale) => segments
      .map(([d, width]) => `<path d="${d}" stroke-width="${(width * scale).toFixed(2)}"/>`)
      .join('');
    glass.setAttribute('viewBox', `0 0 ${w} ${h}`);
    glass.innerHTML = `<defs><radialGradient id="glass-haze" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${Math.round(far * 0.45)}">`
      + '<stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
      + `<rect width="${w}" height="${h}" fill="url(#glass-haze)"/>`
      + `<g class="shards">${shards}</g>`
      + `<g class="shade">${paths(1)}</g>`
      + `<g class="glint" transform="translate(-.8 -.8)">${paths(0.45)}</g>`;
  }

  function placeHole() {
    const { x, y } = impact();
    hole.style.left = `${x}px`;
    hole.style.top = `${y}px`;
  }

  function breakGlass() {
    // Wait until the page is on screen, so nobody misses the moment
    if (document.hidden) {
      document.addEventListener('visibilitychange', () => setTimeout(breakGlass, 1200), { once: true });
      return;
    }
    draw();
    placeHole();
    document.body.append(glass, hole);
    const crack = new Audio('assets/audio/glitch-sound.mp3');
    crack.volume = 0.4;
    crack.play().catch(() => {});
    if (reduced()) return;

    const { x, y } = impact();
    glass.animate([
      { clipPath: `circle(0px at ${x}px ${y}px)` },
      { clipPath: `circle(${Math.ceil(reach(x, y))}px at ${x}px ${y}px)` },
    ], { duration: 520, easing: 'cubic-bezier(.12,.9,.22,1)' });
    hole.animate([
      { transform: 'scale(0)', opacity: 0 },
      { transform: 'scale(1.15)', opacity: 1, offset: 0.7 },
      { transform: 'scale(1)', opacity: 1 },
    ], { duration: 760, delay: 140, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });

    const flash = Object.assign(document.createElement('div'), { className: 'impact-flash' });
    flash.style.left = `${x}px`;
    flash.style.top = `${y}px`;
    document.body.append(flash);
    flash.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 600, easing: 'ease-out' })
      .finished.then(() => flash.remove(), () => flash.remove());

    document.querySelectorAll('body > header, body > main, body > footer').forEach((el) => el.animate([
      { transform: 'none' },
      { transform: 'translate(-6px, 3px)' },
      { transform: 'translate(5px, -3px)' },
      { transform: 'translate(-3px, 2px)' },
      { transform: 'translate(1px, -1px)' },
      { transform: 'none' },
    ], { duration: 320, easing: 'ease-out' }));
  }

  // Everything spirals into the hole, then the dark takes the whole screen
  let falling = [];
  let horizon = null;
  function fall() {
    if (hole.classList.contains('feeding')) return;
    hole.classList.add('feeding');
    try { sessionStorage.setItem('calm-tide-arrival', '1'); } catch {}
    if (reduced()) {
      location.href = DESTINATION;
      return;
    }
    const box = hole.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const swirl = [
      { transform: 'none', filter: 'blur(0px)', opacity: 1 },
      { transform: 'scale(.7) rotate(20deg)', filter: 'blur(.6px)', opacity: 1, offset: 0.35 },
      { transform: 'scale(0) rotate(210deg)', filter: 'blur(8px)', opacity: 0 },
    ];
    const timing = { duration: 1400, easing: 'cubic-bezier(.55,0,.8,.25)', fill: 'forwards' };
    [...document.querySelectorAll('body > header, body > main, body > footer'), glass].forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.transformOrigin = `${x - r.left}px ${y - r.top}px`;
      falling.push(el.animate(swirl, timing));
    });
    falling.push(document.body.animate([
      { backgroundColor: getComputedStyle(document.body).backgroundColor },
      { backgroundColor: '#000' },
    ], { duration: 1400, easing: 'ease-in', fill: 'forwards' }));
    falling.push(hole.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }], { duration: 1100, easing: 'ease-in', fill: 'forwards' }));

    const size = Math.ceil(reach(x, y) * 2 + 40);
    horizon = Object.assign(document.createElement('div'), { className: 'event-horizon' });
    Object.assign(horizon.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
    document.body.append(horizon);
    const swallow = horizon.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
      { duration: 650, delay: 950, easing: 'cubic-bezier(.7,0,.9,.4)', fill: 'both' });
    falling.push(swallow);
    swallow.finished.then(() => { location.href = DESTINATION; }, () => {});
  }

  // Coming back with the Back button: undo the fall so the page works again
  addEventListener('pageshow', (e) => {
    if (!e.persisted || !falling.length) return;
    falling.forEach((a) => a.cancel());
    falling = [];
    if (horizon) horizon.remove();
    hole.classList.remove('feeding');
  });

  let queued = false;
  addEventListener('resize', () => {
    if (!glass.isConnected || falling.length || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
      placeHole();
    });
  });

  hole.addEventListener('click', fall);
  setTimeout(breakGlass, CRACK_DELAY);
})();
