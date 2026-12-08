import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { posix, resolve, win32 } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

// Where a Chrome-family browser usually lives. CHROME_PATH wins when it is set.
export function chromeCandidates(env = process.env, platform = process.platform) {
  if (env.CHROME_PATH) return [env.CHROME_PATH];
  if (platform === 'darwin') {
    return ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser'].map((name) => `/Applications/${name}.app/Contents/MacOS/${name}`);
  }
  if (platform === 'win32') {
    return [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((root) => [
      win32.join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      win32.join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ]);
  }
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'];
  return (env.PATH ?? '').split(':').filter(Boolean).flatMap((folder) => names.map((name) => posix.join(folder, name)));
}

export function findChrome(env = process.env, platform = process.platform, exists = existsSync) {
  return chromeCandidates(env, platform).find((path) => exists(path)) ?? null;
}

// Screenshots a local SVG file at twice its size, so small text stays sharp when zoomed.
// Returns false when no Chrome-family browser is found.
export async function savePng(sourcePath, pngPath, width, height) {
  const chrome = findChrome();
  if (!chrome) return false;
  await promisify(execFile)(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${width},${height}`,
    '--force-device-scale-factor=2', `--screenshot=${resolve(pngPath)}`, pathToFileURL(resolve(sourcePath)).href], { timeout: 60_000 });
  return existsSync(pngPath);
}
