// auth.js — post-load: check session, render nav, 2FA enroll flow
(async function () {
  const loginLink = document.getElementById('login-link');
  const postAuth  = document.getElementById('post-auth');
  try {
    const r = await fetch('/api/auth/me', { credentials: 'include' });
    if (r.ok) {
      if (loginLink) loginLink.hidden = true;
      if (postAuth) postAuth.hidden = false;
    }
  } catch {}
})();

// 2FA enroll (login page)
document.getElementById('register-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const r = await fetch('/api/auth/register', { method: 'POST', body: fd });
  const d = await r.json();
  if (d.status === 'needs-totp-setup') {
    document.getElementById('enroll').style.display = 'block';
    document.getElementById('enroll-qr').src = d.qr;
    document.getElementById('enroll-secret').textContent = d.secret;
    document.getElementById('enroll-token').value = d.reg_token;
  } else {
    document.getElementById('msg').textContent = d.error || 'Register';
  }
});
document.getElementById('enroll-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const r = await fetch('/api/auth/2fa-enroll', { method: 'POST', body: fd });
  const d = await r.json();
  if (d.status === 'ok') {
    document.getElementById('msg').textContent = '2FA set. Backup codes: ' + (d.backup_codes?.join(', ') || '');
    location.href = '/';
  } else {
    document.getElementById('msg').textContent = d.error;
  }
});
document.getElementById('login-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const r = await fetch('/api/auth/login', { method: 'POST', body: fd });
  const d = await r.json();
  if (d.status === 'ok') location.href = '/';
  else document.getElementById('msg').textContent = d.error;
});
document.getElementById('backup-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const r = await fetch('/api/auth/login/backup', { method: 'POST', body: fd });
  const d = await r.json();
  if (d.status === 'ok') location.href = '/';
  else document.getElementById('msg').textContent = d.error;
});
document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  location.reload();
});

// Dropdown menu toggle
document.getElementById('dd-toggle')?.addEventListener('click', () => {
  const menu = document.getElementById('dd-menu');
  menu.hidden = !menu.hidden;
  document.getElementById('dd-toggle').setAttribute('aria-expanded', !menu.hidden ? 'true' : 'false');
});