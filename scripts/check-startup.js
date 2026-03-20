const http = require('http');

const checks = [
  { name: 'Frontend', url: 'http://localhost:3000' },
  { name: 'Backend health', url: 'http://localhost:5000/api/health' },
  { name: 'Plants API', url: 'http://localhost:5000/api/plants' },
];

function requestUrl(url, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, body });
      });
    });

    req.on('error', reject);
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`Timeout after ${timeoutMs}ms`));
    });
  });
}

async function withRetries(check, retries = 8, delayMs = 1000) {
  let lastError = null;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const result = await requestUrl(check.url);
      if (result.statusCode >= 200 && result.statusCode < 300) {
        return { ok: true, ...result, attempts: attempt };
      }
      lastError = new Error(`HTTP ${result.statusCode}`);
    } catch (error) {
      lastError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  return { ok: false, error: lastError };
}

async function run() {
  let allOk = true;

  for (const check of checks) {
    const result = await withRetries(check);

    if (result.ok) {
      console.log(`PASS ${check.name}: ${check.url} (${result.statusCode})`);
      continue;
    }

    allOk = false;
    console.error(`FAIL ${check.name}: ${check.url}`);
    console.error(`  ${result.error.message}`);
  }

  if (!allOk) {
    process.exitCode = 1;
    return;
  }

  console.log('All startup checks passed.');
}

run().catch((error) => {
  console.error('Startup check failed unexpectedly:', error.message);
  process.exit(1);
});
