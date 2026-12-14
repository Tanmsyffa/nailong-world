#!/usr/bin/env node
/**
 * Generate a salted scrypt hash for your 6-digit PIN + a random SESSION_SECRET
 * locally on your machine (so your real PIN is never committed to git or typed in chat).
 *
 * Usage:
 *   npm run hash-pin
 */
import crypto from 'node:crypto';
import readline from 'node:readline';

function generateValues(pin) {
  if (!/^\d{6}$/.test(pin)) {
    console.error('\nError: PIN harus tepat 6 digit angka (contoh: 170527).');
    process.exit(1);
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 32).toString('hex');
  const pinHash = `scrypt:${salt}:${derived}`;
  const sessionSecret = crypto.randomBytes(32).toString('hex');

  console.log('\nBerhasil dibuat! Salin dua baris ini ke Vercel Environment Variables (Production & Preview)');
  console.log('dan ke .env.local (jika ingin menguji lokal):\n');
  console.log(`PLAY_PIN_HASH=${pinHash}`);
  console.log(`SESSION_SECRET=${sessionSecret}`);
  console.log('\nCatatan: JANGAN commit .env.local ke git.\n');
}

const argPin = process.argv[2];
if (argPin) {
  generateValues(argPin.trim());
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Masukkan 6 digit PIN yang kamu inginkan: ', (answer) => {
    rl.close();
    generateValues(answer.trim());
  });
}
