const { spawn } = require('child_process');
const path = require('path');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

console.log('🚀 Starting FacilitatePlay Full-Stack Development Environment...');

// Start Server
const serverProcess = spawn(npmCmd, ['--prefix', 'server', 'run', 'dev'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH },
});

// Start Client
const clientProcess = spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH },
});

process.on('SIGINT', () => {
  serverProcess.kill();
  clientProcess.kill();
  process.exit();
});
