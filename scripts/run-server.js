const fs = require('fs/promises');
const childProcess = require('child_process');

const envPath = '.env';

function createEnvFile() {
    const defaultEnvFields = {
        USE_LOCAL_MONGODB: 'true',
        MONGODB_URI: 'mongodb://illumineers-user:illumineers-password@localhost:27017/illumineers-global',
        ENVIRONMENT: 'development',

        EMAIL_WHITELIST: 'order66@dev.local, thisistheway@dev.local',

        GAME_NODE_HOST: 'localhost',
        GAME_NODE_NAME: 'test1',
        GAME_NODE_SOCKET_IO_PORT: '9500',
        NEXTAUTH_SECRET: 'verysecret',
        USE_LOCAL_ACTION_TIMER: 'true'
    };
    return fs.writeFile(
        envPath,
        Object.entries(defaultEnvFields)
            .map(([key, value]) => `${key}="${value}"`)
            .join('\n')
    );
}

async function fileExists(path) {
    try {
        await fs.stat(path);
        return true;
    } catch (error) {
        return false;
    }
}

async function runCommand() {
    const envFileExists = await fileExists(envPath);

    if (!envFileExists) {
        console.log('Creating .env file.');
        await createEnvFile();
    }

    // Copy static card data on first run (these files don't change during development)
    const cardDataBuildPath = './build/test/json';
    if (!await fileExists(cardDataBuildPath)) {
        console.log('Copying card data (first run only)...');
        childProcess.execSync('node_modules/.bin/cpy ./test/json/ ./build/', { stdio: 'inherit' });
        childProcess.execSync('node_modules/.bin/cpy ./test/helpers/ ./build/', { stdio: 'inherit' });
        childProcess.execSync('node_modules/.bin/cpy ./card-data-version.txt ./build/server/', { stdio: 'inherit' });
    }

    // Compile test helpers once — GameServer requires them at runtime and they are
    // not covered by the main tsconfig watch (which outputs to build/server/).
    console.log('Compiling test helpers...');
    childProcess.execSync('npx tsc --incremental -p ./test/tsconfig.json', {
        stdio: 'inherit',
        env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=12288' }
    });

    // Incremental tsc does not re-copy these JSON inputs if they are missing from outDir;
    // require() at runtime expects them next to the emitted .js (see LorcanaProfanityMatcher).
    childProcess.execSync(
        'node_modules/.bin/cpy \'./server/utils/profanityFilter/termLists/*.json\' \'./build/server/utils/profanityFilter/termLists/\'',
        { stdio: 'inherit' }
    );

    // Watch mode: tsc-watch recompiles only changed files on each save,
    // then automatically restarts the server via --onSuccess.
    console.log('Starting TypeScript watch mode...');
    console.log('Server will start after the first compile. Save any .ts file to trigger a rebuild + restart.');
    // Use --maxNodeMem to limit heap for the compiler only; the game server
    // inherits the spawned environment, so NODE_OPTIONS must not be set here.
    const watchProcess = childProcess.spawn(
        'npx',
        ['tsc-watch', '--incremental', '--maxNodeMem', '8192', '--onSuccess', 'node ./build/server/gamenode'],
        { stdio: 'inherit' }
    );

    watchProcess.on('exit', (code) => {
        process.exit(code ?? 0);
    });
}

runCommand();
