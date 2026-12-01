import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import electron from 'electron';
import { RELAUNCH_EXIT_CODE } from '../electron/visibilityPolicy.js';

const server = await createServer({ configFile: 'vite.config.mjs' });
await server.listen();

const url = server.resolvedUrls.local[0];
server.printUrls();

function launchElectron() {
  const child = spawn(electron, ['.'], {
    stdio: 'inherit',
    env: { ...process.env, VITE_DEV_SERVER_URL: url },
  });

  child.on('close', async (code) => {
    // The app asked for a full relaunch. Keep Vite alive and start Electron
    // again instead of tearing down the dev server.
    if (code === RELAUNCH_EXIT_CODE) {
      launchElectron();
      return;
    }
    await server.close();
    process.exit(0);
  });
}

launchElectron();
