#!/usr/bin/env node
const { spawn } = require('child_process');
const http = require('http');

let devProcess = null;

function requestUrl(url, timeoutMs = 2500) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.on('data', () => {});
      res.on('end', () => {
        resolve(res.statusCode >= 200 && res.statusCode < 300);
      });
    });

    req.on('error', () => resolve(false));
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForServices(timeoutMs = 60000) {
  const start = Date.now();
  const checks = [
    'http://localhost:3000',
    'http://localhost:5000/api/health',
    'http://localhost:5000/api/plants',
  ];

  while (Date.now() - start < timeoutMs) {
    let allReady = true;

    for (const url of checks) {
      const ready = await requestUrl(url);
      if (!ready) {
        allReady = false;
        break;
      }
    }

    if (allReady) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  return false;
}

async function runTest() {
  console.log('Starting dev stack...');
  devProcess = spawn('npm', ['run', 'dev:desktop'], {
    stdio: 'inherit',
    shell: true,
  });

  console.log('Waiting for services to be ready (up to 60s)...');
  const ready = await waitForServices(60000);

  if (!ready) {
    console.error('ERROR: Services did not start in time.');
    if (devProcess) devProcess.kill();
    process.exit(1);
  }

  console.log('\n✓ All services ready. Running tests...\n');

  // Run tests
  const testProcess = spawn('bash', ['scripts/smoke-test.sh'], {
    stdio: 'inherit',
    shell: true,
  });

  testProcess.on('exit', (code) => {
    console.log('\n✓ Tests complete.');
    console.log('Dev stack is still running. Press Ctrl+C to stop.\n');
    // Keep dev process running
  });
}

process.on('SIGINT', () => {
  console.log('\nShutting down dev stack...');
  if (devProcess) {
    devProcess.kill();
  }
  process.exit(0);
});

runTest().catch((error) => {
  console.error('Error:', error.message);
  if (devProcess) devProcess.kill();
  process.exit(1);
});
