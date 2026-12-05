// Landing dialogs. #ai opens Design + AI; a project hash (#vrbo, #checkout, …) opens
// the project dialog on the public landing, titled from the matching card.
const aiDialog = document.getElementById('ai-dialog');
const projectDialog = document.getElementById('project-dialog');
const aiTrigger = document.getElementById('open-ai');
const projectCards = projectDialog ? [...document.querySelectorAll('a.card[aria-controls="project-dialog"]')] : [];
const projectHashes = new Map(projectCards.map(card => [card.getAttribute('href'), card]));
let previousHash = '';
let lastTrigger = null;

function isDialogHash(hash) {
  return hash === '#ai' || projectHashes.has(hash);
}

function showDialog(dialog) {
  if (dialog.open) return;
  dialog.showModal();
  dialog.focus({ preventScroll: true });
  dialog.scrollTop = 0;
}

function fillProjectDialog(card) {
  const meta = card.querySelector('.project-meta');
  projectDialog.querySelector('#project-meta').textContent = meta.firstChild.textContent.trim();
  projectDialog.querySelector('#project-title').textContent = card.querySelector('h3').textContent;
  projectDialog.querySelector('#project-summary').textContent = card.dataset.summary;
}

function syncDialogs() {
  const card = projectHashes.get(location.hash);
  if (location.hash === '#ai') {
    lastTrigger = aiTrigger;
    showDialog(aiDialog);
  } else if (aiDialog.open) {
    aiDialog.close();
  }
  if (!projectDialog) return;
  if (card) {
    lastTrigger = card;
    fillProjectDialog(card);
    showDialog(projectDialog);
  } else if (projectDialog.open) {
    projectDialog.close();
  }
}

function openFromTrigger(event, hash) {
  event.preventDefault();
  if (!isDialogHash(location.hash)) previousHash = location.hash;
  if (location.hash !== hash) history.pushState(null, '', hash);
  syncDialogs();
}

aiTrigger.addEventListener('click', event => openFromTrigger(event, '#ai'));
projectCards.forEach(card => card.addEventListener('click', event => openFromTrigger(event, card.getAttribute('href'))));

[aiDialog, projectDialog].filter(Boolean).forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  // Native dialog cancellation handles Escape and preserves its focus trap.
  dialog.addEventListener('close', () => {
    if (isDialogHash(location.hash)) history.replaceState(null, '', location.pathname + location.search + previousHash);
    lastTrigger?.focus({ preventScroll: true });
  });
});
window.addEventListener('hashchange', syncDialogs);
window.addEventListener('popstate', syncDialogs);
syncDialogs();
