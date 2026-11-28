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
    // User needs to set up 2FA first
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('totp-section').style.display = 'block';
    
    // Show registration form with reg_token
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.style.display = 'none';
      registerForm.querySelector('[name="reg_token"]').value = d.reg_token;
    }
  } else {
    // Password wrong or user not found
    const msg = document.getElementById('msg');
    if (msg) msg.textContent = d.error || 'Invalid credentials';
  }
});

// 2FA form submission
document.getElementById('totp-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  
  // Need reg_token from the needs-totp-setup response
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
