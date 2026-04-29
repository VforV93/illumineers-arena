const { execSync } = require('child_process');
const fs = require('fs');
const rimraf = require('rimraf');

function runCommand(command) {
    console.log('----------------------');
    console.log('RUNNING: ' + command);
    execSync(command, { stdio: 'inherit' });
}

rimraf.sync('./build/server/');
if (fs.existsSync('./.tsbuildinfo-server')) {
    fs.unlinkSync('./.tsbuildinfo-server');
}
fs.mkdirSync('./build/server', { recursive: true });

runCommand('node --max-old-space-size=12288 node_modules/typescript/bin/tsc');
runCommand('node_modules/.bin/cpy ./test/json/ ./build/');
runCommand('node_modules/.bin/cpy ./card-data-version.txt ./build/server/');
