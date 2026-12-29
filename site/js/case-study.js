(() => {
  const viewer = document.querySelector('.image-viewer');
  const image = viewer.querySelector('.viewer-image');
  const figure = viewer.querySelector('figure');
  const caption = viewer.querySelector('.viewer-caption');
  const count = viewer.querySelector('.viewer-count');
  const previous = viewer.querySelector('[data-prev]');
  const next = viewer.querySelector('[data-next]');
  const triggers = [...document.querySelectorAll('.modal-target')];
  let gallery = [];
  let current = 0;
  let opener;
  let openedWithKeyboard = false;
  const sourceImage = trigger => trigger.matches('img') ? trigger : trigger.querySelector('img');
  function show(index) {
    current = index;
    const source = sourceImage(gallery[current]);
    const scrollable = Boolean(gallery[current].closest('.media-panel--scroll'));
    viewer.classList.toggle('image-viewer--scroll', scrollable);
    figure.tabIndex = scrollable ? 0 : -1;
    image.src = gallery[current].dataset.fullSrc || source.currentSrc || source.src;
    image.alt = gallery[current].dataset.fullAlt || source.alt;
    caption.textContent = image.alt;
    count.textContent = `${current + 1} / ${gallery.length}`;
    previous.disabled = current === 0;
    next.disabled = current === gallery.length - 1;
    figure.scrollTo({ top: 0, behavior: 'instant' });
  }
  triggers.forEach(trigger => {
    if (trigger.matches('img')) {
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-label', `Enlarge: ${trigger.alt}`);
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          trigger.click();
        }
      });
    }
    trigger.addEventListener('click', event => {
      const openGallery = trigger.dataset.modalOpenGallery;
      const group = openGallery || trigger.dataset.modalGallery;
      const items = group ? triggers.filter(item => item.dataset.modalGallery === group) : [trigger];
      if (!items.length) return;
      openedWithKeyboard = event.detail === 0;
      opener = trigger;
      gallery = items;
      show(openGallery ? 0 : gallery.indexOf(trigger));
      viewer.showModal();
    });
  });
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (openedWithKeyboard) opener?.focus({ preventScroll: true });
    else opener?.blur();
  });
  previous.addEventListener('click', () => { if (current > 0) show(current - 1); });
  next.addEventListener('click', () => { if (current < gallery.length - 1) show(current + 1); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && current > 0) { event.preventDefault(); show(current - 1); }
    if (event.key === 'ArrowRight' && current < gallery.length - 1) { event.preventDefault(); show(current + 1); }
  });
  const sectionLinks = [...document.querySelectorAll('.case-nav a[href^="#"]')];
  const sections = sectionLinks.map(link => document.querySelector(link.hash)).filter(Boolean);
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (!visible) return;
    sectionLinks.forEach(link => {
      if (link.hash === `#${visible.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-10% 0px -65% 0px' });
  sections.forEach(section => observer.observe(section));

  // Header: hide while scrolling down, show again on any scroll up.
  const header = document.querySelector('body > .nav');
  if (header) {
    header.classList.add('nav--reveal');
    let lastY = window.scrollY;
    let pending = false;
    const update = () => {
      pending = false;
      const y = Math.max(window.scrollY, 0);
      if (Math.abs(y - lastY) < 8) return;
      const hide = y > lastY && y > header.offsetHeight && !header.contains(document.activeElement);
      header.classList.toggle('nav--hidden', hide);
      lastY = y;
    };
    window.addEventListener('scroll', () => {
      if (!pending) { pending = true; requestAnimationFrame(update); }
    }, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('nav--hidden'));
  }
})();
