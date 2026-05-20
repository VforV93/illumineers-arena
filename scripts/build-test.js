const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const rimraf = require('rimraf');

// Explicit node invocation (same idea as build-server.js) so heap size does not
// depend on merging NODE_OPTIONS. Test tsconfig pulls in the full server graph.
const TSC = 'node --max-old-space-size=16192 ' + path.join('node_modules', 'typescript', 'bin', 'tsc');

function runCommand(command, env = {}) {
    console.log('----------------------');
    console.log('RUNNING: ' + command);
    execSync(command, {
        stdio: 'inherit',
        env: {
            ...process.env,
            ...env
        }
    });
}

function runTypeScriptCommand(args) {
    runCommand(`${TSC} ${args}`);
}

const isFast = process.argv.length > 2 && process.argv[2] === '--fast-build';
let buildAll = !isFast;

if (!isFast) {
    rimraf.sync('./build/');
}

if (!fs.existsSync('./build/server')) {
    fs.mkdirSync('./build/server', { recursive: true });
    buildAll = true;
}

if (!buildAll && !fs.existsSync('./build/test/json')) {
    fs.mkdirSync('./build/test/json', { recursive: true });
    runCommand('cpy ./test/json/ ./build/');
}

if (!buildAll) {
    runTypeScriptCommand('-p ./test/tsconfig.json');
} else {
    // Running both compilers in parallel can overwhelm CI runners because the
    // test config also includes the server sources. Build them sequentially
    // instead to keep memory usage predictable.
    runCommand(`${TSC} && ${TSC} -p ./test/tsconfig.json && cpy ./test/json/ ./build/`);
}

runCommand('cpy ./card-data-version.txt ./build/server/');