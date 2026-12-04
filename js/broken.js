const counter = $('.pollution-counter');
counter.addEventListener('click', () => { counter.textContent = counter.textContent === '0' ? '3' : '0'; });

const pick = (list) => list[Math.floor(Math.random() * list.length)];
setInterval(() => {
  if (document.body.classList.contains('frozen')) return;
  $('.wave-height').textContent = pick(['3.5 ft', '0 ft', '900 ft']);
  $('.tide').textContent = pick(['Low', 'High', 'Both']);
}, 2500);

// Temperature changes quickly. Lower TEMP_DELAY (milliseconds) to make it faster.
const TEMP_DELAY = 250;
const temps = ['58 F', '212 F', '-4 F', '999 F', '0 F', '73 F'];
let tempIndex = 0;
setInterval(() => {
  if (document.body.classList.contains('frozen')) return;
  tempIndex = (tempIndex + 1) % temps.length;
  $('.water-temp').textContent = temps[tempIndex];
}, TEMP_DELAY);

$('.quality-bar').addEventListener('pointerenter', () => { $('.quality-status span').textContent = 'SAFE (do not swim)'; });
$('.quality-bar').addEventListener('pointerleave', () => { $('.quality-status span').textContent = 'Unknown'; });

const ctx = $('#pollution-graph').getContext('2d');
[40, 90, 20, 130, 5, 110].forEach((h, i) => {
  ctx.fillStyle = i % 2 ? '#ff6b57' : '#2ee6c4';
  ctx.fillRect(10 + i * 48, 150 - h, 34, h);
});

let escaping = false;
async function escapeTide() {
  if (escaping) return;
  escaping = true;
  document.body.classList.add('frozen');
  await wait(1500);
  document.body.classList.replace('frozen', 'glitching');
  play('glitch-sound');
  await wait(1800);
  document.body.classList.remove('glitching');
  $('.escape-screen').hidden = false;
  for (const ch of 'THE TIDE REMEMBERS YOU. LEAVE NOW.') {
    $('.escape-text').textContent += ch;
    await wait(60);
  }
  $('.escape-button').hidden = false;
  $('.escape-button').focus();
}
// ===== TWIN TIDE: the shell only opens the way out when index.html is open twice =====
// Each open copy of the page signs a shared register in localStorage.
const TWIN_KEY = 'broken-tide-tabs';
const TWIN_STALE = 90000; // a copy that has not signed for 90 s counts as closed
const tabId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
function readTabs() {
  try { return JSON.parse(localStorage.getItem(TWIN_KEY)) || {}; } catch { return {}; }
}
function writeTabs(tabs) {
  try { localStorage.setItem(TWIN_KEY, JSON.stringify(tabs)); } catch {}
}
function openCopies() {
  const now = Date.now();
  const tabs = readTabs();
  Object.keys(tabs).forEach((id) => { if (now - tabs[id] > TWIN_STALE) delete tabs[id]; });
  return tabs;
}
function signIn() {
  const tabs = openCopies();
  tabs[tabId] = Date.now();
  writeTabs(tabs);
  updateShell();
}
function signOut() {
  const tabs = readTabs();
  delete tabs[tabId];
  writeTabs(tabs);
}
const hasTwin = () => Object.keys(openCopies()).length >= 2;
function updateShell() {
  $('.hidden-shell').classList.toggle('twin', hasTwin());
}
signIn();
setInterval(signIn, 5000);
addEventListener('storage', (e) => { if (e.key === TWIN_KEY) updateShell(); });
addEventListener('pagehide', signOut);
addEventListener('pageshow', (e) => { if (e.persisted) signIn(); });

function tryShell() {
  signIn();
  if (hasTwin()) escapeTide();
  else popup('The shell is silent. The tide needs a twin.');
}
$('.hidden-shell').addEventListener('click', tryShell);
$('.hidden-shell').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryShell(); });

// ===== EXTRA BUGS: delete any block you don't want =====
const busy = () => escaping || document.body.classList.contains('frozen');

// Error popups (max 2, close button works)
const errors = ['Error: ocean.exe has stopped', 'Warning: tide is undefined', 'Success: failed successfully', 'Low disk space in the sea'];
function popup(text) {
  if (busy() || document.querySelectorAll('.popup').length >= 2) return;
  const box = Object.assign(document.createElement('button'), { className: 'popup', textContent: `${text}  [X]` });
  box.onclick = () => box.remove();
  $('.popups').append(box);
}
setTimeout(() => popup(errors[0]), 3000);
setInterval(() => popup(pick(errors)), 12000);

// Loader climbs past 100%
let percent = 97;
setInterval(() => {
  if (busy()) return;
  percent = percent > 240 ? -12 : percent + 7;
  $('.percent').textContent = percent;
  $('.loader progress').value = Math.max(0, percent % 100);
}, 900);

// The fix button runs away, then makes things worse
let dodges = 0;
const fix = $('.fix-button');
fix.addEventListener('pointerenter', () => {
  if (dodges++ < 4) fix.style.transform = `translate(${pick([-40, 60, 100])}px, ${pick([-30, 25])}px)`;
});
fix.addEventListener('click', () => { document.body.classList.toggle('upside'); popup('Site fixed. (It is not.)'); });

// Menu text scrambles on hover
document.querySelectorAll('.nav a').forEach((link) => {
  const original = link.textContent;
  link.addEventListener('pointerenter', () => { link.textContent = [...original].sort(() => Math.random() - 0.5).join(''); });
  link.addEventListener('pointerleave', () => { link.textContent = original; });
  link.addEventListener('click', (e) => { if (link.getAttribute('href') === '#') { e.preventDefault(); popup('404: page washed away'); } });
});

// Session counter counts backwards
let sessions = 12345;
setInterval(() => { if (!busy()) $('.session-counter').textContent = (sessions -= 111).toLocaleString('en-US'); }, 1500);

// ===== LIZARD: crosses from top right to bottom left, carrying blocks =====
const LIZARD_TIME = 9000;   // how long one crossing takes (ms)
const LIZARD_PAUSE = 12000; // rest between crossings (ms)
const LIZARD_SIZE = 170;    // width and height (px)

const lizard = document.createElement('div');
lizard.className = 'lizard';
lizard.setAttribute('aria-hidden', 'true');
lizard.style.width = lizard.style.height = `${LIZARD_SIZE}px`;
// The drawing faces right; the code rotates it toward where it is walking.
lizard.innerHTML = `
<svg viewBox="0 0 200 200">
  <g class="legs legs-a"><path d="M122 90 L140 62 L158 60"/><path d="M82 110 L66 138 L48 140"/></g>
  <g class="legs legs-b"><path d="M122 110 L140 138 L158 140"/><path d="M82 90 L66 62 L48 60"/></g>
  <path class="skin" d="M75 90 Q40 86 4 118 Q40 108 75 112 Z"/>
  <ellipse class="skin" cx="102" cy="100" rx="40" ry="20"/>
  <path class="skin" d="M132 88 Q160 76 190 100 Q160 124 132 112 Z"/>
  <circle cx="163" cy="89" r="6" fill="#fff"/><circle cx="163" cy="111" r="6" fill="#fff"/>
  <circle cx="165" cy="89" r="3" fill="#000"/><circle cx="165" cy="111" r="3" fill="#000"/>
</svg>`;
lizard.hidden = true;
document.body.append(lizard);

// A brighter version of each block colour, so the lizard stays visible on top of it
function skinColour(block) {
  return getComputedStyle(block).getPropertyValue('--skin').trim() || '#7dff6a';
}

function crossScreen() {
  if (escaping) return;
  const carried = new Map(); // block -> where the lizard was when it grabbed it
  const start = performance.now();
  lizard.hidden = false;
  lizard.style.setProperty('--lizard', '#7dff6a');

  function step(now) {
    const t = Math.min((now - start) / LIZARD_TIME, 1);
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const x = width + LIZARD_SIZE / 2 - t * (width + LIZARD_SIZE); // centre of lizard
    const y = -LIZARD_SIZE / 2 + t * (height + LIZARD_SIZE);
    const angle = Math.atan2(height + LIZARD_SIZE, -(width + LIZARD_SIZE));
    lizard.style.transform = `translate(${x - LIZARD_SIZE / 2}px, ${y - LIZARD_SIZE / 2}px) rotate(${angle}rad)`;

    // Grab any visible block the lizard's body touches
    const reach = LIZARD_SIZE / 4;
    document.querySelectorAll('main > section:not([hidden])').forEach((block) => {
      if (carried.has(block)) return;
      const r = block.getBoundingClientRect();
      if (x + reach > r.left && x - reach < r.right && y + reach > r.top && y - reach < r.bottom) {
        carried.set(block, { x, y, scroll: window.scrollY });
        block.classList.add('carried');
        lizard.style.setProperty('--lizard', skinColour(block));
      }
    });

    // Move carried blocks along with the lizard (also while the page is scrolled)
    carried.forEach((from, block) => {
      block.style.translate = `${x - from.x}px ${y - from.y + window.scrollY - from.scroll}px`;
    });

    if (t < 1 && !escaping) requestAnimationFrame(step);
    else finish();
  }

  // Put every block back so the page can still be used
  function finish() {
    lizard.hidden = true;
    carried.forEach((from, block) => {
      block.classList.replace('carried', 'returning');
      block.style.translate = '';
      setTimeout(() => block.classList.remove('returning'), 1300);
    });
    setTimeout(crossScreen, LIZARD_PAUSE);
  }
  requestAnimationFrame(step);
}
setTimeout(crossScreen, 4000);
