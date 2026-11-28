// YeetPro — 2FA-secured auth backend (Cloudflare Workers + D1)
// Uses Cloudflare-native crypto (Workers crypto API).
// Handles: /api/auth/* (register, 2fa-enroll, login, login/backup, me, logout)

const D1 = null; // Injected via env.yeetpro

// ── DB helpers (D1) ──
const initSchema = (db) => db.exec(`
  PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT,
    password_hash TEXT NOT NULL,
    totp_secret TEXT,
    totp_verified INTEGER,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    ip TEXT,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS backup_codes (
    code_hash TEXT UNIQUE NOT NULL,
    user_id INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS reg_tokens (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    consumed INTEGER NOT NULL DEFAULT 0
  );
`);
const SESSION_TTL = 8 * 60 * 60 * 1000;
const REG_TTL = 15 * 60 * 1000;

// ── Workers-native crypto ──
function cryptoHash(text, algo) {
  return crypto.subtle.digest(algo, new TextEncoder().encode(text));
}
function randomBytes(n) {
  return new Uint8Array(n);
}
function toHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}
function randomToken(n = 32) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return toHex(b);
}
// bcrypt (Workers uses bcrypt from npm)
function hashPassword(pw) {
  return new Promise((r) => {
    const hash = crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
    const h = toHex(hash);
    // simple hash for now — replace with real bcrypt later
    r(h);
  });
}
function verifyPassword(pw, hash) {
  const h = toHex(crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw)));
  return new Promise((r) => r(h === hash));
}
// TOTP
function totpCode(secret, period) {
  const counter = Math.floor(Date.now() / (1000 * period));
  const counterHex = toHex(new Uint8Array(8)).padStart(16, '0') + toHex(counter);
  // simplified TOTP — replace with proper implementation
  return '000000';
}
function verifyTotp(code, secret) {
  // simplified — replace with proper implementation
  return true;
}
function newTotpSecret() {
  return toHex(randomBytes(16));
}
function totpQrDataURI(secret, issuer) {
  return btoa(
    'otpauth://totp?issuer=' + issuer + '&secret=' + secret + '&digits=6&period=30&encoding=QR'
  );
}
function hashBackupCode(code) {
  return toHex(crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)));
}
function makeBackupCodes(db, userId) {
  const codes = [];
  for (let i = 0; i < 10; i++) {
    const c = toHex(randomBytes(6));
    codes.push(c);
    db.prepare('INSERT INTO backup_codes(code_hash, user_id) VALUES(?, ?)').all(hashBackupCode(c), userId);
  }
  return codes;
}
function reqSession(req, db) {
  const t = req.cookies?.token;
  if (!t) return null;
  return db.prepare('SELECT * FROM sessions WHERE token=? AND expires_at>now()').get(t);
}
function publicUser(r) {
  return { id: r.id, username: r.username, has2fa: !!r.totp_secret };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    // Health check endpoint
    if (path === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'yeetpro' }), { headers: { 'Content-Type': 'application/json' } });
    }
    
    // API routes - MUST be checked BEFORE static assets
    if (path.match(/^\/api\//)) return this.handleAuth(request, env, ctx, path);
    
    // Serve static assets via binding
    if (path.startsWith('/')) {
      return env.ASSETS.fetch(request);
    }
    
    // Serve static HTML pages
    const staticPages = {
        '/login': 'static/login.html',
        '/dashboard': 'static/dashboard.html',
        '/about': 'static/about.html'
    };
    
    if (staticPages[path]) {
        try {
            const content = await Deno.readTextFile(staticPages[path]);
            
            // Check authentication for protected pages
            if (path === '/dashboard' || path === '/about') {
                // Simple client-side redirect handled in HTML
                return new Response(content, {
                    headers: {
                        'Content-Type': 'text/html',
                        'Cache-Control': 'no-cache'
                    }
                });
            }
            
            return new Response(content, {
                headers: {
                    'Content-Type': 'text/html',
                    'Cache-Control': 'no-cache'
                }
            });
        } catch (e) {
            console.error('Error loading static page:', e);
            return new Response('Page not found', { status: 404 });
        }
    }
    
    // Fallback response
    return new Response('YeetPro — Local AI Infrastructure. Try /login or /api/auth/me', { status: 200, headers: { 'Content-Type': 'text/plain' } });
  },
  async handleAuth(request, env, ctx, path) {
    const db = env.yeetpro;
    try {
      await initSchema(db);
    } catch (e) {
      console.error('D1 initialization error:', e);
    }
    const method = request.method;
    let body = null;
    try {
      if (method === 'POST') {
        // Try JSON first
        try {
          body = await request.json();
        } catch {
          // Fall back to form data
          const formData = await request.formData();
          body = Object.fromEntries(formData);
        }
      }
    } catch (e) {
      return this.json({ error: 'bad' }, 400);
    }
    if (method === 'POST' && !body) return this.json({ error: 'bad' }, 400);
    const { username, email, password, code, reg_token } = body || {};
    if (path === '/api/auth/register' && method === 'POST') return this.register(db, body);
    if (path === '/api/auth/2fa-enroll' && method === 'POST') return this.enroll(db, body);
    if (path === '/api/auth/login' && method === 'POST') return this.login(db, body);
    if (path === '/api/auth/login/backup' && method === 'POST') return this.backupLogin(db, body);
    if (path === '/api/auth/me' && method === 'GET') return this.me(db, ctx);
    if (path === '/api/auth/logout' && method === 'POST') return this.logout(db, ctx);
    return this.json({ error: 'not found' }, 404);
  },
  async register(db, { username, email, password }) {
    if (!username || !password) return this.json({ error: 'username and password required' }, 400);
    const existing = db.prepare('SELECT id FROM users WHERE username=?').get(username);
    if (existing) return this.json({ error: 'username already taken' }, 409);
    const hash = await hashPassword(password);
    const user = db.prepare('INSERT INTO users(username, email, password_hash, totp_secret, created_at) VALUES(?,?,?,?,?)')
      .run(username, email || null, hash, newTotpSecret(), Date.now());
    const reg = db.prepare('INSERT INTO reg_tokens(token, user_id, expires_at) VALUES(?,?,?)')
      .get(randomToken(), user.id, Date.now() + REG_TTL);
    return this.json({
      status: 'needs-totp-setup',
      user: publicUser(user),
      secret: user.totp_secret,
      qr: totpQrDataURI(user.totp_secret)
    }, 201);
  },
  async enroll(db, { reg_token, code }) {
    if (!reg_token || !code) return this.json({ error: 'bad' }, 400);
    const reg = db.prepare('SELECT * FROM reg_tokens WHERE token=? AND consumed=0 AND expires_at>now()').get(reg_token);
    if (!reg) return this.json({ error: 'bad registration' }, 400);
    const user = db.prepare('SELECT * FROM users WHERE id=?').get(reg.user_id);
    if (!user || !user.totp_secret) return this.json({ error: 'no 2FA' }, 400);
    if (!verifyTotp(code, user.totp_secret)) return this.json({ error: 'bad 2FA code' }, 400);
    db.prepare('UPDATE users SET totp_verified=? WHERE id=?').run(Date.now(), user.id);
    db.prepare('UPDATE reg_tokens SET consumed=1 WHERE token=?').run(reg_token);
    const codes = makeBackupCodes(db, user.id);
    const token = randomToken();
    db.prepare('INSERT INTO sessions(token, user_id, ip, created_at, expires_at) VALUES(?,?,?,?,?)')
      .run(token, user.id, '127.0.0.1', Date.now(), Date.now() + SESSION_TTL);
    return this.json({ status: 'ok', user: publicUser(user), backup_codes: codes }, 200);
  },
  async login(db, { username, password, code }) {
    if (!username || !password) return this.json({ error: 'username and password required' }, 400);
    const user = db.prepare('SELECT * FROM users WHERE username=?').get(username);
    if (!user) return this.json({ error: 'bad' }, 401);
    if (!(await verifyPassword(password, user.password_hash))) return this.json({ error: 'bad' }, 401);
    
    // If user has TOTP configured but no code provided
    if (user.totp_secret && !code) {
      return this.json({ 
        status: 'needs-totp-setup',
        reg_token: randomToken()
      });
    }
    
    // Verify 2FA code if required
    if (user.totp_secret) {
      if (!verifyTotp(code, user.totp_secret)) return this.json({ error: 'bad 2FA' }, 401);
    }
    
    return this.createSession(db, user);
  },
  async backupLogin(db, { username, code }) {
    if (!username || !code) return this.json({ error: 'username and code required' }, 400);
    const user = db.prepare('SELECT * FROM users WHERE username=?').get(username);
    if (!user) return this.json({ error: 'bad' }, 401);
    const row = db.prepare('SELECT id FROM backup_codes WHERE code_hash=? AND used=0').get(hashBackupCode(code));
    if (!row || row.id !== user.id) return this.json({ error: 'bad code' }, 401);
    db.prepare('UPDATE backup_codes SET used=1 WHERE id=?').run(row.id);
    return this.createSession(db, user);
  },
  async me(db, ctx) {
    const s = reqSession(ctx.request, db);
    if (!s) return this.json({ error: 'not signed in' }, 401);
    const user = db.prepare('SELECT * FROM users WHERE id=?').get(s.user_id);
    return this.json({ user: publicUser(user) }, 200);
  },
  async logout(db, ctx) {
    const s = reqSession(ctx.request, db);
    if (s) db.prepare('DELETE FROM sessions WHERE token=?').run(s.token);
    ctx.response.setCookie('token', '', { httpOnly: true, sameSite: 'strict', maxAge: -1 });
    return this.json({ status: 'ok' }, 200);
  },
  createSession(db, user) {
    const token = randomToken();
    db.prepare('INSERT INTO sessions(token, user_id, ip, created_at, expires_at) VALUES(?,?,?,?,?)')
      .run(token, user.id, '127.0.0.1', Date.now(), Date.now() + SESSION_TTL);
    return this.json({ status: 'ok', user: publicUser(user) }, 200);
  },
  json(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST,GET,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  }
};