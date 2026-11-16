const aiDialog = document.getElementById('ai-dialog');
const aiTrigger = document.getElementById('open-ai');
aiTrigger.addEventListener('click', () => aiDialog.showModal());
aiDialog.querySelector('.close').addEventListener('click', () => aiDialog.close());
aiDialog.addEventListener('click', event => {
  const bounds = aiDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) aiDialog.close();
});
aiDialog.addEventListener('close', () => aiTrigger.focus());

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
