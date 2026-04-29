// Translates a .ts source file path (passed by VS Code's ${file} variable)
// into the corresponding compiled .js path under build/, then runs Jasmine.
// This lets "Debug Open Jasmine Test" work even though Jasmine only reads
// compiled output from build/test/**/*.js.

const { execSync } = require('child_process');
const path = require('path');

const inputFile = process.argv[2];
if (!inputFile) {
    console.error('Usage: node scripts/run-jasmine-test.js <path-to-spec-file>');
    process.exit(1);
}

const workspaceFolder = path.resolve(__dirname, '..');
const absInput = path.resolve(inputFile);
const relInput = path.relative(workspaceFolder, absInput);

// test/server/Foo.spec.ts  →  build/test/server/Foo.spec.js
const relBuilt = path.join('build', relInput).replace(/\.ts$/, '.js');
const absBuilt = path.join(workspaceFolder, relBuilt);

const jasmine = path.join(workspaceFolder, 'node_modules', 'jasmine', 'bin', 'jasmine.js');
const cmd = `node --enable-source-maps "${jasmine}" --config=./jasmine.json --random=false "${absBuilt}"`;

console.log('Running:', cmd);
execSync(cmd, { stdio: 'inherit', cwd: workspaceFolder });
