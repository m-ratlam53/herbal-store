
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { spawn } from 'child_process';
import { writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, '../../server');
const seedOutputPath = path.resolve(__dirname, '../.seed-output.json');

const PORT = process.env.E2E_BACKEND_PORT || '5050';
const CLIENT_URL = process.env.E2E_CLIENT_URL || 'http://localhost:5173';

function baseEnv(mongoUri) {
  return {
    ...process.env,
    NODE_ENV: 'development',
    PORT,
    MONGO_URI: mongoUri,
    CLIENT_URL,
    FRONTEND_URL: CLIENT_URL,
    CORS_ORIGINS: CLIENT_URL,
    JWT_SECRET: 'e2e-test-secret-not-for-production-use',
    JWT_EXPIRE: '7d',
    CLOUDINARY_CLOUD_NAME: 'e2e-test',
    CLOUDINARY_API_KEY: 'e2e-test-key',
    CLOUDINARY_API_SECRET: 'e2e-test-secret',
    RAZORPAY_KEY_ID: 'rzp_test_e2e0000000000',
    RAZORPAY_KEY_SECRET: 'e2e-test-razorpay-secret',
    RAZORPAY_WEBHOOK_SECRET: 'e2e-test-webhook-secret',
    ENABLE_TEST_ENDPOINTS: 'true',
    SMTP_HOST: '',
    SMTP_EMAIL: '',
    SMTP_PASSWORD: '',
    SENTRY_DSN: '',
  };
}

function run(cmd, args, opts) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts, stdio: ['ignore', 'pipe', 'inherit'] });
    let stdout = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      process.stdout.write(chunk);
    });
    child.on('exit', (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function waitForHealth(url, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Backend health check at ${url} timed out after ${timeoutMs}ms`);
}

function firstCookie(res) {
  const multi = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : null;
  const raw = multi && multi.length ? multi[0] : res.headers.get('set-cookie');
  return raw ? raw.split(';')[0] : null;
}

async function enableCodForE2E(baseUrl) {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ email: 'admin@e2e.test', password: 'AdminPass123!' }),
  });
  if (!loginRes.ok) {
    throw new Error(`[e2e] admin login failed while enabling COD: ${loginRes.status}`);
  }
  const cookie = firstCookie(loginRes);
  if (!cookie) {
    throw new Error('[e2e] admin login did not return a session cookie');
  }

  const settingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      Cookie: cookie,
    },
    body: JSON.stringify({ codEnabled: true }),
  });
  if (!settingsRes.ok) {
    throw new Error(`[e2e] enabling codEnabled failed: ${settingsRes.status}`);
  }
}

async function main() {
  console.log('[e2e] starting in-memory MongoDB replica set (required for transactions)...');
  const mongod = await MongoMemoryReplSet.create({
    replSet: { count: 1, dbName: 'herbstore_e2e' },
  });
  await mongod.waitUntilRunning();
  const mongoUri = mongod.getUri();
  console.log(`[e2e] MongoDB ready at ${mongoUri}`);

  const env = baseEnv(mongoUri);

  console.log('[e2e] seeding database...');
  const seedStdout = await run(process.execPath, ['scripts/e2eSeed.js'], { cwd: serverDir, env });
  const match = seedStdout.match(/SEED_JSON_START\s*([\s\S]*?)\s*SEED_JSON_END/);
  if (!match) throw new Error('Could not parse seed output JSON');
  const seedData = JSON.parse(match[1].trim());
  writeFileSync(seedOutputPath, JSON.stringify(seedData, null, 2));
  console.log(`[e2e] seed data written to ${seedOutputPath}`);

  console.log('[e2e] starting backend server...');
  const serverChild = spawn(process.execPath, ['server.js'], {
    cwd: serverDir,
    env,
    stdio: 'inherit',
  });

  const cleanup = () => {
    try { serverChild.kill(); } catch {}
    mongod.stop().catch(() => {}).then(() => mongod.cleanup?.().catch(() => {}));
  };
  process.on('SIGINT', () => { cleanup(); process.exit(0); });
  process.on('SIGTERM', () => { cleanup(); process.exit(0); });
  process.on('exit', cleanup);

  serverChild.on('exit', (code) => {
    console.error(`[e2e] backend server exited unexpectedly with code ${code}`);
    process.exit(code || 1);
  });

  await waitForHealth(`http://localhost:${PORT}/api/health`);

  console.log('[e2e] enabling COD via the admin settings API...');
  await enableCodForE2E(`http://localhost:${PORT}`);
  console.log('[e2e] COD enabled for test run');

  console.log('[e2e] backend ready for tests');
}

main().catch((err) => {
  console.error('[e2e] failed to start test backend:', err);
  process.exit(1);
});
