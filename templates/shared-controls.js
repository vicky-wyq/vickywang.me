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
