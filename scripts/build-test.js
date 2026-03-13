const { execSync } = require('child_process');
const fs = require('fs');
const rimraf = require('rimraf');

const defaultNodeOptions = process.env.NODE_OPTIONS || '--max-old-space-size=6144';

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

function runTypeScriptCommand(command) {
    runCommand(command, { NODE_OPTIONS: defaultNodeOptions });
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
    runTypeScriptCommand('tsc -p ./test/tsconfig.json');
} else {
    // Running both compilers in parallel can overwhelm CI runners because the
    // test config also includes the server sources. Build them sequentially
    // instead to keep memory usage predictable.
    runTypeScriptCommand('tsc && tsc -p ./test/tsconfig.json && cpy ./test/json/ ./build/');
}

runCommand('cpy ./card-data-version.txt ./build/server/');