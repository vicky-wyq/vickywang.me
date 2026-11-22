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

// Copy email: any page with #copy-email and #copy-email-status (landing, resume).
(() => {
  const button = document.getElementById('copy-email');
  const status = document.getElementById('copy-email-status');
  if (!button || !status) return;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      status.textContent = 'Email copied.';
    } catch {
      status.textContent = `Email: ${button.dataset.email}`;
    }
  });
})();
