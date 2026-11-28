#!/usr/bin/env node
// Add a test user to YeetPro D1 database
// Requires: wrangler d1 execute yeetpro --file=add-user.sql

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const USERNAME = process.env.USERNAME || 'YeetTest';
const PASSWORD = process.env.PASSWORD || 'Y33tPr0!!';
const EMAIL = process.env.EMAIL || 'test@yeetpro.local';
const DB_NAME = process.env.DB_NAME || 'yeetpro';
const SQL_FILE = path.join(process.cwd(), 'scripts', 'add-user.sql');

// Hash password
const hash = crypto.scryptSync(PASSWORD, 'salt', 64).toString('hex');

// Generate SQL
const sql = `
PRAGMA foreign_keys=ON;
INSERT OR IGNORE INTO users (username, email, password_hash, totp_secret, created_at)
VALUES ('${USERNAME}', '${EMAIL}', '${hash}', NULL, strftime('%s', 'now'));
`;

fs.writeFileSync(SQL_FILE, sql);
console.log('Generated SQL:', SQL_FILE);
console.log();
console.log(`Username: ${USERNAME}`);
console.log(`Password: ${PASSWORD}`);
console.log();
console.log('Run this command to execute:');
console.log(`  wrangler d1 execute ${DB_NAME} --file=${SQL_FILE}`);
console.log();
console.log('Or pipe directly:');
console.log(`  echo '${sql}' | wrangler d1 execute ${DB_NAME} --stdin`);
