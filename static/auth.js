// auth.js — post-load: check session, render nav
(async function () {
  const loginLink = document.getElementById('login-link');
  const postAuth = document.getElementById('post-auth');
  try {
    const r = await fetch('/api/auth/me', { credentials: 'include' });
    if (r.ok) {
      if (loginLink) loginLink.hidden = true;
      if (postAuth) postAuth.hidden = false;
    }
  } catch {}
})();

// Login form submission
document.getElementById('login-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const r = await fetch('/api/auth/login', { 
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: fd
  });
  const d = await r.json();
  
  if (d.status === 'ok') {
    location.href = '/dashboard';
  } else if (d.status === 'needs-totp-setup') {
    // Show 2FA section
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('totp-section').style.display = 'block';
  } else {
    const msg = document.getElementById('msg');
    if (msg) msg.textContent = d.error || 'Invalid credentials';
  }
});

// 2FA form submission
document.getElementById('totp-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const r = await fetch('/api/auth/2fa-enroll', { 
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: fd
  });
  const d = await r.json();
  
  if (d.status === 'ok') {
    location.href = '/dashboard';
  } else {
    const msg = document.getElementById('msg');
    if (msg) msg.textContent = d.error || 'Invalid code';
  }
});

// Logout
document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  location.reload();
});
