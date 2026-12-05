// Explicit input modality avoids mobile browsers retaining a keyboard-style ring
// when dialog.showModal() moves focus after a touch.
(() => {
  const root = document.documentElement;
  root.dataset.inputModality = 'pointer';
  document.addEventListener('pointerdown', () => {
    root.dataset.inputModality = 'pointer';
  }, true);
  document.addEventListener('keydown', event => {
    // Escape dismisses a dialog without switching pointer users to keyboard navigation.
    if (event.key !== 'Escape' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      root.dataset.inputModality = 'keyboard';
    }
  }, true);
})();

// The shared résumé can be opened from either landing page.
(() => {
  const close = document.querySelector('.resume-page .case-close');
  if (!close) return;

  const current = new URL(window.location.href);
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const fromWorkboard = current.searchParams.get('from') === 'workboard' || (
    referrer?.origin === current.origin && /^\/workboard(?:\/|$)/.test(referrer.pathname)
  );
  if (fromWorkboard) close.href = '/workboard/';
})();

// Copy email: every button[data-email]. Its status element is data-status, or
// #copy-email-status by default (landing, resume, project dialog).
document.querySelectorAll('button[data-email]').forEach(button => {
  const status = document.getElementById(button.dataset.status || 'copy-email-status');
  if (!status) return;

  const label = button.textContent.trim();
  const email = button.dataset.email;
  let resetTimer;
  let copying = false;

  button.addEventListener('click', async () => {
    if (copying) return;
    copying = true;
    clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(email);
      button.textContent = 'Copied';
      status.removeAttribute('data-copy-error');
      status.textContent = 'Email copied.';
      resetTimer = setTimeout(() => {
        button.textContent = label;
        status.textContent = '';
      }, 2500);
    } catch {
      button.textContent = label;
      status.setAttribute('data-copy-error', '');
      status.textContent = `Couldn’t copy. Email: ${email}`;
    } finally {
      copying = false;
    }
  });
});
