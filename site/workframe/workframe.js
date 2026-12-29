/* Workframe landing (test concept): the arrival, once, and the Design + AI dialog.
   The layout is CSS only. */
(() => {
  const tour = document.querySelector('.tour');
  const map = tour.querySelector('.map');
  const bar = tour.querySelector('.topbar');
  const spots = [...map.querySelectorAll('.spot')];
  const sides = [...map.querySelectorAll('.map-side')];
  const token = (name) => parseFloat(getComputedStyle(document.body).getPropertyValue(name));
  // Where both sides sit in one row (the 1200px layout in workframe.css), with motion allowed.
  const arrivalMedia = matchMedia('(min-width: 1200px) and (prefers-reduced-motion: no-preference)');

  /* ---------- Arrival ---------- */
  // Once, on the first screen: the headline's full stop hops to the end of "What renters see"
  // (which inks red as it lands), across to "What providers run" (green), and back to end the
  // sentence. Any scroll or resize ends it at once, in its final state.
  const scrolled = () => -tour.getBoundingClientRect().top; // 0 at the top of the page
  const stop = map.querySelector('.map-stop');
  const sideStops = sides.map((el) => el.querySelector('.map-side-stop'));
  const ORIGIN = [0.5, 0.78]; // the dot, inside its 1em box
  let arrival = null;

  function arrive() {
    if (!arrivalMedia.matches || arrival || Math.abs(scrolled()) > 2) { endArrival(); return; }
    const css = getComputedStyle(document.body);
    const home = stop.getBoundingClientRect();
    const at = (r, s) => ({ x: r.left + ORIGIN[0] * r.width, y: r.top + ORIGIN[1] * r.height, s });
    const a = at(home, 1);
    const pose = (p, color) => ({ x: p.x - a.x, y: p.y - a.y, s: p.s, color, screen: p });
    const ink = css.getPropertyValue('--ink').trim();
    const LAND = 0.7; // at a heading the dot stays near the headline's size, so it reads as a dot
    const points = [
      pose(a, ink),
      pose(at(sideStops[0].getBoundingClientRect(), LAND), css.getPropertyValue('--demand').trim()),
      pose(at(sideStops[1].getBoundingClientRect(), LAND), css.getPropertyValue('--supply').trim()),
      pose(a, ink),
    ];
    // lift: how far each arc rises above the straight line between its ends, in screen px.
    const HOPS = [{ ms: 650, lift: 200 }, { ms: 600, lift: 220 }, { ms: 500, lift: 160 }];
    const REST = 420;
    const DELAY = 500;
    const frames = [];
    let t = 0;
    const key = (p, sx, sy, color) => frames.push({
      time: t,
      transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
      color,
    });
    const landings = [];
    key(points[0], 1, 1, ink);
    HOPS.forEach((hop, i) => {
      const from = points[i];
      const to = points[i + 1];
      // A crouch, then an arc: across and lifted by a parabola, size easing between.
      // It takes the color of where it is going as it leaves.
      t += 90; key(from, from.s * 1.15, from.s * 0.85, from.color);
      // As high as asked, but the top of the arc stays below the top bar.
      const mid = (from.screen.y + to.screen.y) / 2;
      const lift = Math.max(0, Math.min(hop.lift, mid - bar.offsetHeight - token('--space-6')));
      const STEPS = 20;
      for (let n = 1; n <= STEPS; n += 1) {
        const f = n / STEPS; // steady across, so the parabola reads as a thrown arc
        const p = { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f - lift * 4 * f * (1 - f) };
        const sc = from.s + (to.s - from.s) * f;
        t = frames[frames.length - 1].time + hop.ms / STEPS;
        key(p, sc, sc, to.color);
      }
      landings.push({ time: t, side: i, at: to.screen, color: to.color });
      t += 70; key(to, to.s * 1.3, to.s * 0.7, to.color); // squash on landing
      t += 130; key(to, to.s, to.s, to.color);
      if (i < HOPS.length - 1) { t += REST; key(to, to.s, to.s, to.color); }
    });
    const total = t;
    const animation = stop.animate(frames.map(({ time, ...f }) => ({ ...f, offset: time / total })), {
      duration: total, delay: DELAY, easing: 'linear',
    });
    stop.style.transformOrigin = `${ORIGIN[0] * 100}% ${ORIGIN[1] * 100}%`;
    const rings = [];
    const timers = landings.filter((l) => sides[l.side]).map((l) => setTimeout(() => {
      // That side lights up: its heading, then its cards.
      sides[l.side].classList.add('is-inked');
      spots.filter((el) => el.classList.contains(l.side ? 'spot--provider' : 'spot--renter'))
        .forEach((el) => el.classList.add('is-inked'));
      const ring = document.createElement('span');
      ring.className = 'arrive-ring';
      ring.style.cssText = `left:${l.at.x}px;top:${l.at.y}px;color:${l.color}`;
      document.body.append(ring);
      rings.push(ring);
      ring.animate([{ opacity: 0.7, transform: 'scale(0.2)' }, { opacity: 0, transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' })
        .finished.then(() => ring.remove(), () => {});
    }, DELAY + l.time));
    arrival = { animation, timers, rings };
    animation.finished.then(endArrival, () => {});
  }

  function endArrival() {
    if (arrival) {
      arrival.timers.forEach(clearTimeout);
      arrival.rings.forEach((ring) => ring.remove());
      arrival.animation.cancel();
    }
    stop.style.transformOrigin = '';
    tour.classList.remove('is-arriving');
    [...sides, ...spots].forEach((el) => el.classList.remove('is-inked'));
    arrival = false; // once per visit
  }

  addEventListener('scroll', () => { if (arrival && Math.abs(scrolled()) > 2) endArrival(); }, { passive: true });
  addEventListener('resize', () => { if (arrival) endArrival(); });
  arrivalMedia.addEventListener('change', () => { if (arrival) endArrival(); });

  // Headings start in ink (no flash of color) only when it will run.
  const willArrive = arrivalMedia.matches && !location.hash && scrollY < 2 && 'animate' in stop;
  if (willArrive) tour.classList.add('is-arriving'); else arrival = false;
  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(() => { if (willArrive) requestAnimationFrame(() => requestAnimationFrame(arrive)); });

  /* ---------- Design + AI dialog ---------- */
  const dialog = document.getElementById('ai-dialog');
  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => dialog.showModal());
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
})();
