function reveal(selector) {
  const el = $(selector);
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth' });
}
// 1. Shark: type "shark" or tap the main heading 3 times
let typed = '', taps = 0;
document.addEventListener('keydown', (e) => {
  typed = (typed + e.key.toLowerCase()).slice(-5);
  if (typed === 'shark') reveal('.shark-hat-section');
  if (typed.endsWith('tide')) document.body.classList.toggle('upside'); // 2. Flip
});
$('.hero h1').addEventListener('click', () => { if (++taps === 3) reveal('.shark-hat-section'); });
// 3. Magic queue: click the session counter
$('.session-counter').addEventListener('click', () => { reveal('.magic-queue-section'); play('magic-queue-sound'); });
// 4. Lock: click the last warning
$('.warning:last-child').addEventListener('click', () => reveal('.lock-tf-in-section'));
// 5. Unlock the truth
$('.lock-tf-in').addEventListener('click', () => { $('.lock-caption').textContent = 'The truth: the ocean was never loading.'; });
// 6. Tab title calls you back
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? 'Come back to the water' : 'The Broken Tide';
});
// 7. Idle for 15 seconds
let idle;
function resetIdle() {
  clearTimeout(idle);
  idle = setTimeout(() => { $('.hero p').textContent = 'You stopped moving. It noticed.'; }, 15000);
}
['pointermove', 'keydown', 'touchstart', 'scroll'].forEach((t) => addEventListener(t, resetIdle));
resetIdle();
// 8. Ocean sound on the wave
const ocean = new Audio('assets/audio/ocean-waves.mp3');
$('.wave').addEventListener('click', () => { if (ocean.paused) ocean.play().catch(() => {}); else ocean.pause(); });
