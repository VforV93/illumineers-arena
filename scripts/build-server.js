const { execSync } = require('child_process');
const fs = require('fs');
const rimraf = require('rimraf');

function runCommand(command) {
    console.log('----------------------');
    console.log('RUNNING: ' + command);
    execSync(command, { stdio: 'inherit' });
}

rimraf.sync('./build/');
fs.mkdirSync('./build/server', { recursive: true });

runCommand('node --max-old-space-size=8192 node_modules/typescript/bin/tsc');
runCommand('cpy ./test/json/ ./build/');
runCommand('cpy ./card-data-version.txt ./build/server/');
