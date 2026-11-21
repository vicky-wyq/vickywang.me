const aiDialog = document.getElementById('ai-dialog');
const aiTrigger = document.getElementById('open-ai');
let previousHash = location.hash === '#ai' ? '' : location.hash;

function syncAiDialog() {
  if (location.hash === '#ai') {
    if (!aiDialog.open) {
      aiDialog.showModal();
      aiDialog.focus({ preventScroll: true });
      aiDialog.scrollTop = 0;
    }
  } else if (aiDialog.open) {
    aiDialog.close();
  }
}
aiTrigger.addEventListener('click', () => {
  previousHash = location.hash === '#ai' ? '' : location.hash;
  if (location.hash !== '#ai') history.pushState(null, '', '#ai');
  syncAiDialog();
});
aiDialog.querySelector('.close').addEventListener('click', () => aiDialog.close());
aiDialog.addEventListener('click', event => {
  const bounds = aiDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) aiDialog.close();
});
// Native dialog cancellation handles Escape and preserves its focus trap.
aiDialog.addEventListener('close', () => {
  if (location.hash === '#ai') history.replaceState(null, '', location.pathname + location.search + previousHash);
  aiTrigger.focus({ preventScroll: true });
});
window.addEventListener('hashchange', syncAiDialog);
window.addEventListener('popstate', syncAiDialog);
syncAiDialog();

const copyEmail = document.getElementById('copy-email');
const copyStatus = document.getElementById('copy-email-status');
copyEmail.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyEmail.dataset.email);
    copyStatus.textContent = 'Email copied.';
  } catch {
    copyStatus.textContent = `Email: ${copyEmail.dataset.email}`;
  }
});
