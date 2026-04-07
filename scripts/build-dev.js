const { execSync } = require('child_process');
const fs = require('fs');
const rimraf = require('rimraf');

function runCommand(command, options = {}) {
    console.log('----------------------');
    console.log('RUNNING: ' + command);
    execSync(command, { stdio: 'inherit', ...options });
}

// Ensure build directories exist
fs.mkdirSync('./build/server', { recursive: true });

// Run TypeScript compilation with increased heap to handle the large codebase.
// Run `npm run build` for a clean production build.
runCommand('npx concurrently "tsc --incremental" "tsc --incremental -p ./test/tsconfig.json"', {
    env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=8192' }
});

runCommand('cpy ./test/json/ ./build/');
runCommand('cpy ./test/helpers/ ./build/');
rimraf.sync('./build/test/server');
runCommand('cpy ./card-data-version.txt ./build/server/');

console.log('Build-dev process completed.');