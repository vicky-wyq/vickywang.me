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

// Case studies (/cases/) and the resume (/resume/) are shared by every landing page.
// Remember which landing the visitor came from, so X, "Back to all work", the Resume
// link and the resume PDF all match it. A landing needs no setup: any page outside
// /cases/ and /resume/ counts as one. With no history, the links written in the HTML stay.
(() => {
  const isShared = path => /^\/(cases|resume)(\/|$)/.test(path);
  // '/some-landing/' -> 'some-landing'; the public landing '/' -> ''.
  const nameOf = path => {
    const first = path.split('/')[1] || '';
    return first.includes('.') ? '' : first;
  };
  const save = name => { try { sessionStorage.setItem('home', name); } catch {} };
  const load = () => { try { return sessionStorage.getItem('home'); } catch { return null; } };

  if (!isShared(window.location.pathname)) {
    save(nameOf(window.location.pathname));
    return;
  }

  const from = new URLSearchParams(window.location.search).get('from');
  const referrer = document.referrer ? new URL(document.referrer) : null;
  let home = null;
  if (from && /^[\w-]+$/.test(from)) home = from;
  else if (referrer?.origin === window.location.origin && !isShared(referrer.pathname)) home = nameOf(referrer.pathname);
  else home = load();
  if (home === null) return;
  save(home);

  document.querySelectorAll('a[data-home]').forEach(link => { link.href = home ? `/${home}/` : '/'; });
  document.querySelectorAll('a[data-resume]').forEach(link => { link.href = home ? `/resume/?from=${home}` : '/resume/'; });
  // scripts/build-resume-pdf.py makes one PDF per landing; only its portfolio link differs.
  // Use this landing's PDF if there is one, otherwise keep the public resume.pdf.
  const pdfLinks = document.querySelectorAll('a[data-resume-pdf]');
  if (home && pdfLinks.length) {
    const pdf = `/resume/Vicky_Wang_Resume_${home}.pdf`;
    fetch(pdf, { method: 'HEAD' }).then(response => {
      if (response.ok) pdfLinks.forEach(link => { link.href = pdf + new URL(link.href).search; });
    }).catch(() => {});
  }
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
