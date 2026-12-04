// Entry point: loads the scripts each page needs, in order.
const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const play = (name) => new Audio(`assets/audio/${name}.mp3`).play().catch(() => {});
const scripts = document.querySelector('.surf-conditions') ? ['broken', 'easter-eggs'] : ['clean'];
scripts.forEach((name) => {
  const s = document.createElement('script');
  s.src = `js/${name}.js`;
  s.async = false;
  document.body.append(s);
});
