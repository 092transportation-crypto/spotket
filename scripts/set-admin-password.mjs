#!/usr/bin/env node
/**
 * Set a new Spotket admin dashboard password.
 *
 *   node scripts/set-admin-password.mjs            (run in your own Terminal)
 *
 * - Asks for the password twice with hidden input (nothing is echoed or printed).
 * - Stores ONLY a scrypt hash: ADMIN_DASHBOARD_PASSWORD_HASH
 *     · in .env.local (gitignored), and adds a SESSION_SECRET there if missing
 *       so the admin login also works locally
 *     · in Vercel (Production + Preview) as a Sensitive variable, via the
 *       Vercel CLI on stdin (never on the command line)
 * - Removes the old plain-text ADMIN_DASHBOARD_PASSWORD (local + Vercel).
 * Redeploy afterwards so the site picks up the new value.
 */
import { spawnSync } from 'node:child_process';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const ENV_FILE = join(ROOT, '.env.local');
const N = 16384, r = 8, p = 1;

function askHidden(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) return reject(new Error('Run this in a Terminal window (needs hidden keyboard input).'));
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (ch) => {
      for (const c of ch) {
        if (c === '\r' || c === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', onData);
          process.stdout.write('\n');
          return resolve(value);
        }
        if (c === '\u0003') {
          stdin.setRawMode(false);
          process.stdout.write('\nCancelled. Nothing changed.\n');
          process.exit(130);
        }
        if (c === '\u007f' || c === '\b') value = value.slice(0, -1);
        else if (c >= ' ') value += c;
      }
    };
    stdin.on('data', onData);
  });
}

function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32, { N, r, p, maxmem: 64 * 1024 * 1024 });
  return `scrypt:${N}:${r}:${p}:${salt.toString('base64url')}:${hash.toString('base64url')}`;
}

function verify(password, stored) {
  const [, n, rr, pp, salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'base64url');
  const actual = scryptSync(password, Buffer.from(salt, 'base64url'), expected.length, { N: +n, r: +rr, p: +pp, maxmem: 64 * 1024 * 1024 });
  return timingSafeEqual(actual, expected);
}

function updateEnvLocal(hash) {
  const lines = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split('\n') : [];
  const keep = lines.filter((l) => !/^\s*(ADMIN_DASHBOARD_PASSWORD|ADMIN_DASHBOARD_PASSWORD_HASH)\s*=/.test(l));
  while (keep.length && keep[keep.length - 1] === '') keep.pop();
  keep.push('', '# Admin dashboard login: scrypt hash only (set with scripts/set-admin-password.mjs)', `ADMIN_DASHBOARD_PASSWORD_HASH=${hash}`);
  let addedSecret = false;
  if (!keep.some((l) => /^\s*SESSION_SECRET\s*=/.test(l))) {
    keep.push(`SESSION_SECRET=${randomBytes(48).toString('base64url')}`);
    addedSecret = true;
  }
  writeFileSync(ENV_FILE, keep.join('\n') + '\n', { mode: 0o600 });
  chmodSync(ENV_FILE, 0o600);
  return addedSecret;
}

const vercel = (args, input) => spawnSync('vercel', [...args, '--scope', '92-limo'], { cwd: ROOT, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });

async function main() {
  console.log('Set a new Spotket admin dashboard password (input is hidden).');
  const pw = await askHidden('New admin password: ');
  if (pw.length < 12) {
    console.log('Too short: use at least 12 characters. Nothing changed.');
    process.exit(1);
  }
  const again = await askHidden('Type it again:      ');
  if (pw !== again) {
    console.log("They don't match. Nothing changed.");
    process.exit(1);
  }
  const hash = hashPassword(pw);
  if (!verify(pw, hash)) throw new Error('hash self-check failed');

  const addedSecret = updateEnvLocal(hash);
  console.log(`✓ .env.local updated (hash only${addedSecret ? ', plus a local SESSION_SECRET' : ''})`);

  for (const env of ['production', 'preview']) {
    const res = vercel(['env', 'add', 'ADMIN_DASHBOARD_PASSWORD_HASH', env, '--sensitive', '--force', '--yes'], hash);
    if (res.status !== 0) {
      console.log(`✗ Vercel ${env}: couldn't set ADMIN_DASHBOARD_PASSWORD_HASH (is the Vercel CLI logged in?). Details:\n${(res.stderr || res.stdout).trim().slice(-400)}`);
      process.exit(1);
    }
    console.log(`✓ Vercel ${env}: ADMIN_DASHBOARD_PASSWORD_HASH set (sensitive)`);
  }
  for (const env of ['production', 'preview']) {
    const res = vercel(['env', 'rm', 'ADMIN_DASHBOARD_PASSWORD', env, '--yes']);
    console.log(res.status === 0 ? `✓ Vercel ${env}: old plain-text ADMIN_DASHBOARD_PASSWORD removed` : `· Vercel ${env}: no plain-text ADMIN_DASHBOARD_PASSWORD to remove`);
  }
  console.log('\nDone. The new password works after the next deploy (Claude will redeploy).');
}

main().catch((e) => {
  console.log(`Error: ${e.message}`);
  process.exit(1);
});
