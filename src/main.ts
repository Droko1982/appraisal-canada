/**
 * Every page is prerendered and works as plain HTML: links navigate, the short
 * form posts, and the menu, theme and click tracking live in a small inline
 * script (index.html). Angular therefore starts on the first interaction, and
 * not while the page is loading. Pages built around a long form start at once.
 */
const events = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'focusin', 'scroll'];
let started = false;

function start(): void {
  if (started) { return; }
  started = true;
  events.forEach(e => removeEventListener(e, start));
  import('./bootstrap').catch(err => console.error(err));
}

if (/\/(contact|appraisers|evaluateurs)\/?$/.test(location.pathname)) {
  start();
} else {
  events.forEach(e => addEventListener(e, start, { passive: true }));
}
