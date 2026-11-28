# YeetPro — Complete Project Documentation

**Last Updated:** November 27, 2026  
**Status:** ✅ Deployed to Cloudflare

---

## Table of Contents
1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Configuration Files](#configuration-files)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Deployment](#deployment)
7. [Local Development](#local-development)
8. [Security Considerations](#security-considerations)

---

## Overview

YeetPro is a 2FA-secured authentication backend built with Cloudflare Workers and D1, featuring a static frontend served via the Assets binding. The application provides user registration, login, and TOTP-based two-factor authentication.

### Tech Stack
- **Runtime:** Cloudflare Workers (v4)
- **Database:** Cloudflare D1 (SQLite)
- **Static Files:** Cloudflare Assets
- **Language:** JavaScript (ES2023+)
- **Crypto:** Native Workers Crypto API

---

## Project Structure

```
/home/nharris/projects/websites/yeetpro/
├── server/
│   └── index.js              # Main Worker script
├── static/
│   ├── assets/
│   │   ├── yeetpro-logo.jpg  # Primary logo
│   │   └── yeetpro-logo2.jpg # Secondary logo
│   ├── app.js                # UI helper functions
│   ├── auth.js               # Authentication logic
│   ├── favicon.ico           # Favicon (SVG converted)
│   ├── favicon.svg           # SVG favicon
│   ├── index.html            # Homepage
│   ├── login.html            # Login page
│   └── stylesheet.css        # Main stylesheet
├── init.sql                  # Database schema initialization
├── wrangler.toml             # Cloudflare configuration
├── package.json              # Node.js dependencies
└── PROJECT_DOCUMENTATION.md  # This file
```

---

## Configuration Files

### wrangler.toml
**Location:** `/home/nharris/projects/websites/yeetpro/wrangler.toml`

```toml
name = "yeetpro"
main = "server/index.js"
compatibility_date = "2026-11-20"
# workers_dev = false  # Disabled for custom domain
routes = [
  { pattern = "yeetpro.com", zone_name = "yeetpro.com" }
]

[[d1_databases]]
binding = "YEETPRO_D1"
database_name = "yeetpro"
# database_id = "ac1a51a7-2d79-4725-b00f-0848709a2430"  # Auto-assigned

[assets]
directory = "./static"
binding = "ASSETS"
```

**Key Settings:**
- `compatibility_date`: Sets Workers runtime compatibility
- `routes`: Maps yeetpro.com to this Worker
- `[[d1_databases]]`: Binds D1 database as `env.YEETPRO_D1`
- `[assets]`: Serves static files from `./static/`

---

## Database Schema

**Database:** Cloudflare D1  
**Name:** `yeetpro`  
**ID:** `ac1a51a7-2d79-4725-b00f-0848709a2430`

### Tables

#### users
Stores user account information.
```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT,
  password_hash TEXT NOT NULL,
  totp_secret TEXT,
  totp_verified INTEGER,
  created_at INTEGER NOT NULL
);
```

**Columns:**
- `id`: Auto-incrementing primary key
- `username`: Unique username (required)
- `email`: User email address
- `password_hash`: SHA-256 hash of password
- `totp_secret`: Base32 TOTP secret for 2FA
- `totp_verified`: Boolean flag (0/1)
- `created_at`: Unix timestamp

#### sessions
Manages user authentication sessions.
```sql
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  ip TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
```

**Columns:**
- `token`: Session identifier
- `user_id`: Foreign key to users.id
- `ip`: Client IP address
- `created_at`: Session creation timestamp
- `expires_at`: Session expiration timestamp (8 hours)

#### backup_codes
Stores one-time use backup codes for 2FA.
```sql
CREATE TABLE IF NOT EXISTS backup_codes (
  code_hash TEXT UNIQUE NOT NULL,
  user_id INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);
```

**Columns:**
- `code_hash`: SHA-256 hash of backup code
- `user_id`: Foreign key to users.id
- `used`: Flag (0/1) indicating if code has been used

#### reg_tokens
Manages registration tokens for TOTP setup.
```sql
CREATE TABLE IF NOT EXISTS reg_tokens (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed INTEGER NOT NULL DEFAULT 0
);
```

**Columns:**
- `token`: Registration token
- `user_id`: Foreign key to users.id
- `expires_at`: Token expiration timestamp (15 minutes)
- `consumed`: Flag (0/1) indicating if token has been used

---

## API Endpoints

### Authentication Flow
```
POST /api/auth/register          → Create account, return TOTP secret
POST /api/auth/2fa-enroll        → Verify TOTP, create session
GET  /api/auth/me                → Get current user info
POST /api/auth/login             → Login with password + TOTP
POST /api/auth/login/backup      → Login with backup code
POST /api/auth/logout            → Invalidate session
```

### Endpoint Details

#### Register
**Endpoint:** `POST /api/auth/register`  
**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password"
}
```
**Response (201):**
```json
{
  "status": "needs-totp-setup",
  "user": {
    "id": 1,
    "username": "john_doe",
    "has2fa": true
  },
  "secret": "JBSWY3DPEHPK3PXP",
  "qr": "otpauth://totp?issuer=YeetPro&secret=..."
}
```

#### Enroll (Complete 2FA)
**Endpoint:** `POST /api/auth/2fa-enroll`  
**Request Body:**
```json
{
  "reg_token": "abc123def456",
  "code": "123456"
}
```
**Response (200):**
```json
{
  "status": "ok",
  "user": {
    "id": 1,
    "username": "john_doe",
    "has2fa": true
  },
  "backup_codes": ["abc123", "def456", ...]
}
```

#### Login
**Endpoint:** `POST /api/auth/login`  
**Request Body:**
```json
{
  "username": "john_doe",
  "password": "secure_password",
  "code": "123456"
}
```
**Response (200):**
```json
{
  "status": "ok",
  "user": {
    "id": 1,
    "username": "john_doe",
    "has2fa": true
  }
}
```

#### Get Current User
**Endpoint:** `GET /api/auth/me`  
**Headers:** Cookie: `token=<session_token>`  
**Response (200):**
```json
{
  "user": {
    "id": 1,
    "username": "john_doe",
    "has2fa": true
  }
}
```

#### Logout
**Endpoint:** `POST /api/auth/logout`  
**Headers:** Cookie: `token=<session_token>`  
**Response (200):**
```json
{
  "status": "ok"
}
```

---

## Deployment

### Deploy to Cloudflare
```bash
cd /home/nharris/projects/websites/yeetpro
wrangler deploy
```

### Local Development
```bash
cd /home/nharris/projects/websites/yeetpro
wrangler dev server/index.js --env yeetpro
# Access at: http://localhost:8787
```

### Deploy with Custom Domain
The route is configured in `wrangler.toml`:
```toml
routes = [
  { pattern = "yeetpro.com", zone_name = "yeetpro.com" }
]
```

**DNS Configuration:**
- Ensure yeetpro.com A record points to Cloudflare
- Verify SSL/TLS is enabled in Cloudflare dashboard
- Route traffic to the Workers route (not origin)

---

## Local Development

### Prerequisites
- Node.js 18+
- Wrangler CLI: `npm install -g wrangler`
- Cloudflare account with D1 and Assets enabled

### Starting Dev Server
```bash
cd /home/nharris/projects/websites/yeetpro
wrangler dev server/index.js --env yeetpro
```

**Available URLs:**
- Homepage: http://localhost:8787/
- Health check: http://localhost:8787/health
- Login page: http://localhost:8787/login.html
- API endpoint: http://localhost:8787/api/auth/me

### Database Initialization
```bash
# Initialize schema locally
wrangler d1 execute yeetpro --file=init.sql

# Push schema to remote
wrangler d1 execute yeetpro --file=init.sql --remote
```

---

## Security Considerations

### Current Implementation
- **Password Hashing:** SHA-256 (placeholder for bcrypt)
- **TOTP:** Uses `otplib` library
- **Session Management:** Server-side tokens with expiration
- **CORS:** Enabled for all origins (for development only)

### Recommendations
1. **Upgrade Password Hashing:** Replace SHA-256 with bcrypt or Argon2
2. **Rate Limiting:** Add rate limiting to login/register endpoints
3. **HTTPS Only:** Enforce HTTPS in production
4. **Security Headers:** Add Content-Security-Policy, X-Frame-Options
5. **Backup Codes:** Store as encrypted blobs, not plain text
6. **IP Logging:** Log failed authentication attempts
7. **Session Rotation:** Rotate session tokens on password change

### Environment Variables
Currently no sensitive environment variables are used. Consider adding:
```toml
[vars]
API_SECRET = "your-secret-key"
```

---

## File Locations Summary

| File | Purpose |
|------|---------|
| `server/index.js` | Main Worker script with auth logic |
| `static/index.html` | Homepage template |
| `static/login.html` | Login page template |
| `static/stylesheet.css` | Main stylesheet (REI Cedar Design System) |
| `static/app.js` | UI helper functions |
| `static/auth.js` | Authentication client-side logic |
| `init.sql` | Database schema initialization |
| `wrangler.toml` | Cloudflare configuration |
| `package.json` | Node.js dependencies |

---

## Quick Reference

### Commands
```bash
# Deploy
wrangler deploy

# Local dev
wrangler dev server/index.js --env yeetpro

# List databases
wrangler d1 list

# Execute SQL
wrangler d1 execute yeetpro --file=init.sql --remote
```

### Environment
- **Domain:** https://yeetpro.com
- **Database ID:** ac1a51a7-2d79-4725-b00f-0848709a2430
- **Worker Version:** 9131ddc4-29bd-49c5-babc-a0bd920e60e6

---

## Troubleshooting

### Common Issues
1. **"assets property missing directory"** - Use `[assets]` not `[[assets]]`
2. **D1 database not found** - Ensure wrangler.toml has correct binding
3. **404 on API endpoints** - Check route order in server/index.js
4. **Connection refused locally** - Server must be running with `wrangler dev`

### Logs
```bash
# View deployment logs
wrangler tail

# View local dev logs
# (shown in terminal during wrangler dev)
```

---

## License
© 2026 YeetPro. All rights reserved.
