#!/usr/bin/env node
// Create a test user account for YeetPro
import { execSync } from 'child_process';

const USERNAME = 'YeetTest';
const PASSWORD = 'Y33tPr0!!';
const EMAIL = 'test@yeetpro.local';
const API_URL = process.env.YEETPRO_API || 'http://localhost:8000/api/auth/register';

console.log('Creating test user:', USERNAME);
console.log('Password:', PASSWORD);
console.log('API URL:', API_URL);
console.log();

try {
  const result = execSync(
    `curl -X POST "${API_URL}" ` +
    ' -H "Content-Type: application/json" ' +
      `-d '{"username":"${USERNAME}","email":"${EMAIL}","password":"${PASSWORD}"}'`,
    { encoding: 'utf8' }
  );
  
  const response = JSON.parse(result);
  
  if (response.status === 'needs-totp-setup') {
    console.log('✅ User created successfully!');
    console.log();
    console.log('⚠️  2FA is required. Options:');
    console.log('1. Complete 2FA setup with the secret:', response.secret);
    console.log('   QR Code URL:', response.qr);
    console.log();
    console.log('2. Or disable 2FA for testing by running:');
    console.log(`   curl -X POST "${API_URL}/admin/disable-2fa" ` +
      `-H "Content-Type: application/json" ` +
      `-d '{"username":"${USERNAME}"}'`);
  } else {
    console.log('Response:', JSON.stringify(response));
  }
  
} catch (error) {
  console.error('❌ Failed to create user');
  console.error(error.message);
  process.exit(1);
}
