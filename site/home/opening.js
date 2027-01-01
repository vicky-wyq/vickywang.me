/* The opening of the door landing, for / and /workstory/. Load it in <head> without defer, so it is set before the first paint.
   1. The headline is there with a gap. "both" comes from the left and "sides" from the right to fill it,
      each in the color of its side: renters and providers.
   2. They squeeze, and that pushes the two labels out: beside the headline, or under it on a phone.
      The labels take the colors with them, and the two words turn dark.
   3. The door forms and the labels go to their places.
   Skip or scrolling down ends it. It plays once per visit, and never for reduced motion or a link to a section. Without it the page is simply open. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const WAIT = 260, MEET = 640, SETTLE = 200, HOLD = 90, SQUEEZE = 170, SLIDE = 660, LAND = 240, READ = 130, RISE = 950; // milliseconds
  const T = { meet: WAIT + MEET };
  T.settle = T.meet + SETTLE;
  T.squeeze = T.settle + HOLD;
  T.slide = T.squeeze + SQUEEZE;
  T.past = T.slide + SLIDE;
  T.land = T.past + LAND;
  T.shut = T.land + READ;
  T.end = T.shut + RISE;
  const at = (ms) => ms / T.end;
  const fast = 'cubic-bezier(.22, .7, .2, 1)', soft = 'cubic-bezier(.45, 0, .4, 1)', rise = 'cubic-bezier(.7, 0, .2, 1)';
  const phone = matchMedia('(max-width: 860px)'); // the same width as in home.css: the two sides are under the door
  let timers = [], running = [];

  const opening = () => root.classList.contains('door-full') || root.classList.contains('door-shut');

  const meetAndPush = () => {
    if (!opening()) return; // skipped already
    const both = document.querySelector('.both'), sides = document.querySelector('.sides');
    const b = both.getBoundingClientRect(), s = sides.getBoundingClientRect();
    const h1 = parseFloat(getComputedStyle(document.querySelector('.intro h1')).fontSize);
    const design = document.querySelector('.rest'), start = design.getBoundingClientRect().left;
    const title = document.querySelector('.intro h1').getBoundingClientRect(), under = phone.matches, middle = document.documentElement.clientWidth / 2;
    const over = h1 * .11, squeeze = h1 * .1;
    const move = (x) => `translateX(${x}px)`;
    const colorOf = (el) => getComputedStyle(document.querySelector(el)).color, ink = colorOf('.intro h1');
    const word = (el, from, dir, color) => running.push(el.animate([
      { offset: 0, opacity: 1, color, transform: move(from) },
      { offset: at(WAIT), opacity: 1, transform: move(from), easing: fast },
      { offset: at(T.meet), opacity: 1, transform: move(over * dir), easing: soft },
      { offset: at(T.settle), opacity: 1, transform: 'none' },
      { offset: at(T.squeeze), opacity: 1, transform: 'none', easing: soft },
      { offset: at(T.slide), opacity: 1, color, transform: move(squeeze * dir), easing: soft },
      { offset: at(T.slide + SLIDE * .3), opacity: 1, transform: 'none' },
      { offset: at(T.past), color: ink },
      { offset: 1, opacity: 1, color: ink, transform: 'none' },
    ], { duration: T.end, fill: 'both' }));
    word(both, -b.right - 20, 1, colorOf('.side--renter')); // it passes behind "I design"
    word(sides, innerWidth - s.left + 20, -1, colorOf('.side--provider'));

    document.querySelectorAll('.side').forEach((side) => {
      const left = side.classList.contains('side--renter'), dir = left ? -1 : 1;
      const range = document.createRange();
      range.selectNodeContents(side);
      const text = range.getBoundingClientRect(), width = side.getBoundingClientRect().width;
      const big = under ? 1.12 : h1 * .74 / parseFloat(getComputedStyle(side).fontSize);
      // On a wide screen the labels come out at both ends of the headline, on the same line.
      // On a phone there is no room beside it: they come out of the middle, under the headline.
      const y = (under ? title.bottom + h1 * 1.25 : b.top + b.height / 2 + h1 * .09) - (text.top + text.height / 2);
      const from = under ? { left: middle, right: middle } : { left: start, right: s.right };
      const edge = under ? middle + 7 * dir : left ? start - h1 * .1 : s.right + h1 * .1;
      const x = left ? from.left - text.left : from.right - (text.left + text.width * big);
      // Only the part that has come out shows.
      const clip = (dx) => left
        ? `inset(-20px ${width - (edge - text.left - dx) / big}px -20px -20px)`
        : `inset(-20px -400px -20px ${(edge - text.left - dx) / big}px)`;
      const open = 'inset(-20px -400px -20px -20px)';
      const pose = (dx, dy, k) => `translate(${dx}px, ${dy}px) scale(${k})`;
      const past = h1 * (under ? .2 : .34) * dir;
      running.push(side.animate([
        { offset: 0, opacity: 0, transform: pose(x, y, big), clipPath: clip(x) },
        { offset: at(T.slide - 1), opacity: 0, transform: pose(x, y, big), clipPath: clip(x) },
        { offset: at(T.slide), opacity: 1, transform: pose(x, y, big), clipPath: clip(x), easing: fast },
        { offset: at(T.past), opacity: 1, transform: pose(past, y, big), clipPath: clip(past), easing: soft },
        { offset: at(T.land), opacity: 1, transform: pose(0, y, big), clipPath: clip(0) },
        { offset: at(T.shut), opacity: 1, transform: pose(0, y, big), clipPath: open, easing: rise },
        { offset: 1, opacity: 1, transform: 'none', clipPath: open },
      ], { duration: T.end, fill: 'both' }));
    });
  };

  // Also used by the Replay button (home.js).
  window.openTheDoor = () => {
    timers.forEach(clearTimeout);
    running.forEach((a) => a.cancel());
    running = [];
    document.querySelector('.replay').style.pointerEvents = '';
    const moves = !still.matches;
    root.classList.add('door-snap', 'door-full'); // back to the start, without animating
    root.classList.remove('door-shut');
    const shut = moves ? T.shut : 1450;
    if (moves) requestAnimationFrame(meetAndPush);
    timers = [
      setTimeout(() => root.classList.remove('door-snap'), 60),
      setTimeout(() => root.classList.replace('door-full', 'door-shut'), shut),
      setTimeout(() => root.classList.remove('door-shut'), shut + RISE - 250),
      setTimeout(() => running.forEach((a) => a.cancel()), shut + RISE + 1200),
    ];
  };
  // Skip: go straight to the finished page. For the button, and for anyone who just starts to scroll.
  const skip = () => {
    if (!opening()) return;
    timers.forEach(clearTimeout);
    running.forEach((a) => a.cancel());
    running = [];
    root.classList.add('door-snap');
    root.classList.remove('door-full', 'door-shut');
    const replay = document.querySelector('.replay');
    if (replay) replay.style.pointerEvents = 'none'; // it is in the same place: a double click must not start it again
    timers = [
      setTimeout(() => root.classList.remove('door-snap'), 60),
      setTimeout(() => { if (replay) replay.style.pointerEvents = ''; }, 700),
    ];
  };
  addEventListener('click', (e) => { if (e.target.closest?.('.skip')) skip(); });
  addEventListener('wheel', (e) => { if (e.deltaY > 0) skip(); }, { passive: true });
  addEventListener('touchmove', skip, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running.length) skip(); });
  addEventListener('keydown', (e) => { if (['Escape', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) skip(); });

  let seen = false;
  try { seen = sessionStorage.getItem('door-opened'); sessionStorage.setItem('door-opened', '1'); } catch {}
  if (seen || location.hash || still.matches) return;
  root.classList.add('door-full');
  // A tab opened in the background waits with the headline until someone looks at it. Leaving the tab ends the opening.
  const seenNow = () => new Promise((go) => {
    if (!document.hidden) return go();
    document.addEventListener('visibilitychange', () => go(), { once: true });
  });
  addEventListener('DOMContentLoaded', () => Promise.race([document.fonts.ready, new Promise((go) => setTimeout(go, 1500))])
    .then(seenNow).then(() => { if (opening()) window.openTheDoor(); }));
})();
