/* The door landing: the before/after sliders, Replay and the dialogs.
   The opening is a small script in index.html, so it is set before the first paint. */
(() => {
  document.querySelectorAll('.compare input').forEach((input) => {
    const show = () => input.parentElement.style.setProperty('--before', `${input.value}%`);
    input.addEventListener('input', show);
    show(); // the browser may restore an earlier value
  });

  document.querySelector('.replay').addEventListener('click', () => {
    scrollTo(0, 0);
    window.openTheDoor();
  });

  // Any button with data-open-dialog="id". A project button also fills in its name and summary.
  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dialog = document.getElementById(btn.dataset.openDialog);
      if (btn.dataset.summary) {
        dialog.querySelector('h2').textContent = btn.closest('.project').querySelector('h2').textContent;
        dialog.querySelector('.dialog-summary').textContent = btn.dataset.summary;
      }
      dialog.showModal();
    });
  });
  document.querySelectorAll('.dialog').forEach((dialog) => {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });
})();
