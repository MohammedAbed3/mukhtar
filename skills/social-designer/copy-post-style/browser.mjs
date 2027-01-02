// Drives the browser this computer already has: Chrome, Edge, Brave or Chromium. No packages, nothing installed.
// It runs without a window on an empty temporary profile that is deleted afterwards, so your own sign-ins, history,
// extensions and open tabs are never touched. No telemetry. Node 18+.
//
// CHROME_PATH=/path/to/browser picks one. Otherwise: installed browsers, then copies other tools already downloaded.
// node browser.mjs   prints the one it would use, for another tool that takes a browser's path
// This file is the same in every posts.design skill that opens pages. Finding the browser and talking to it over a pipe
// started from measure.mjs in extract-taste, https://github.com/ibelick/skills (commit 354dab8a), under this licence:
//
//   MIT License. Copyright (c) 2026 Julien Thibeaut
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
//   documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
//   rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
//   permit persons to whom the Software is furnished to do so, subject to the following conditions:
//   The above copyright notice and this permission notice shall be included in all copies or substantial portions of
//   the Software.
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
//   WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS
//   OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
//   OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NONE = `No usable browser found. These scripts need Chrome, Edge, Brave or Chromium (Safari and Firefox alone can't run them).
Nothing was installed. Agent: offer your person these choices, and install nothing without a yes.
  1. Your own browser tool, if you have one that opens pages and takes screenshots.
  2. Installing Chrome, Edge or Brave.
  3. A small headless Chrome: npx @puppeteer/browsers install chrome-headless-shell@stable --path "${join(homedir(), '.cache', 'puppeteer')}"
     or Playwright's: npx playwright install chromium
If they already have one in another location, set CHROME_PATH to its program file.`;

/** Copies that Playwright, Puppeteer or HyperFrames downloaded, newest first. */
function downloaded(dir, depth = 4) {
  let names = [];
  try { names = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { return []; }
  return names.sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).flatMap((name) => {
    const at = join(dir, name), build = name.match(/^chrome(-headless-shell)?-(linux|mac|win)/);
    if (!build) return depth && /^(chrom|linux|mac|win|\d)/.test(name) ? downloaded(at, depth - 1) : [];
    if (build[1]) return [join(at, 'chrome-headless-shell' + (build[2] === 'win' ? '.exe' : ''))];
    return build[2] === 'mac' ? ['Google Chrome for Testing', 'Chromium'].map((n) => join(at, `${n}.app`, 'Contents', 'MacOS', n)) : [join(at, build[2] === 'win' ? 'chrome.exe' : 'chrome')];
  });
}

/** Every browser here that can run the scripts, in the order they are tried. */
export function findBrowsers() {
  const env = process.env, home = homedir(), found = [];
  if (env.CHROME_PATH && !existsSync(env.CHROME_PATH)) console.error(`CHROME_PATH is set to ${env.CHROME_PATH}, which is not there. Looking for another browser.`);
  if (env.CHROME_PATH) found.push(env.CHROME_PATH);
  if (process.platform === 'darwin') {
    for (const n of ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium', 'Google Chrome Canary']) for (const root of ['/Applications', join(home, 'Applications')]) found.push(`${root}/${n}.app/Contents/MacOS/${n}`);
  } else if (process.platform === 'win32') {
    for (const app of ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe', 'Chromium/Application/chrome.exe']) for (const root of [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA]) if (root) found.push(join(root, app));
  } else {
    found.push('/opt/google/chrome/chrome', '/opt/microsoft/msedge/msedge', '/opt/brave.com/brave/brave');
    const dirs = [...new Set([...(env.PATH || '').split(delimiter).filter((d) => d.startsWith('/')), '/usr/bin', '/usr/local/bin', '/snap/bin'])];
    for (const n of ['google-chrome-stable', 'google-chrome', 'microsoft-edge-stable', 'microsoft-edge', 'brave-browser', 'brave', 'chromium', 'chromium-browser']) for (const d of dirs) found.push(join(d, n));
  }
  const cache = process.platform === 'darwin' ? join(home, 'Library', 'Caches') : process.platform === 'win32' ? env.LOCALAPPDATA || home : join(home, '.cache');
  for (const dir of [env.PLAYWRIGHT_BROWSERS_PATH, join(cache, 'ms-playwright'), env.PUPPETEER_CACHE_DIR, join(home, '.cache', 'puppeteer'), join(home, '.cache', 'hyperframes')]) if (dir) found.push(...downloaded(dir));
  return [...new Set(found)].filter((p) => existsSync(p));
}

const FLAGS = [
  '--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--no-service-autorun', '--disable-search-engine-choice-screen',
  // nothing of its own: no sync, extensions, updates or background requests, and no question about the system's keychain
  '--disable-sync', '--disable-extensions', '--disable-default-apps', '--disable-component-update', '--disable-background-networking', '--disable-breakpad', '--metrics-recording-only', '--password-store=basic', '--use-mock-keychain',
  '--disable-features=Translate,MediaRouter,OptimizationHints,PaintHolding,HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,msForceBrowserSignIn', '--edge-skip-compat-layer-relaunch', '--do-not-de-elevate',
  // the same picture on every computer: plain sRGB, letters placed exactly, no scrollbars, a mouse, and nothing slowed down for being out of sight
  '--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars', '--mute-audio', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4',
  '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader',
];

/** Starts one browser program and waits until it answers. */
async function start(program, args) {
  const profile = mkdtempSync(join(tmpdir(), 'skill-browser-'));
  const child = spawn(program, [...FLAGS, ...args, `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], windowsHide: true });
  const [, , log, input, output] = child.stdio, pending = new Map(), listeners = new Set();
  let said = '', id = 0, parts = [], over;
  const gone = new Promise((done) => {
    const end = (why) => { over ??= why; for (const p of pending.values()) p.fail(new Error(over)); pending.clear(); done(); };
    child.on('error', (e) => end(e.message)); child.on('exit', () => end('The browser stopped.'));
  });
  log.on('data', (d) => { said = (said + d).slice(-4000); });
  input.on('error', () => {}); output.on('error', () => {});
  output.on('data', (chunk) => {
    let from = 0;
    for (let at; (at = chunk.indexOf(0, from)) >= 0; from = at + 1) {
      const msg = JSON.parse(Buffer.concat([...parts, chunk.subarray(from, at)]).toString('utf8')), p = pending.get(msg.id);
      parts = [];
      if (msg.method) for (const f of [...listeners]) f(msg);
      if (!p) continue;
      pending.delete(msg.id);
      if (msg.error) p.fail(new Error(`${p.method}: ${msg.error.message}`)); else p.ok(msg.result);
    }
    parts.push(chunk.subarray(from));
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
    if (over) return fail(new Error(over));
    pending.set(++id, { ok, fail, method, sessionId }); input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  // a page that crashed or closed answers nothing more
  const drop = (sessionId, why) => { for (const [k, p] of pending) if (p.sessionId === sessionId) { pending.delete(k); p.fail(new Error(why)); } };
  const clean = () => { try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch { /* the system clears its own temporary folder */ } };
  const kill = () => { child.kill('SIGKILL'); clean(); };
  const stopped = (signal) => { kill(); process.exit(signal === 'SIGINT' ? 130 : 143); };
  process.once('exit', kill); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(s, stopped);
  const close = async () => {
    send('Browser.close').catch(() => {});
    const late = setTimeout(() => child.kill('SIGKILL'), 5000);
    await gone; clearTimeout(late); clean();
    process.off('exit', kill); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.off(s, stopped);
  };
  const slow = setTimeout(() => child.kill('SIGKILL'), 30000);
  try { await send('Browser.getVersion'); } catch (e) { await close(); throw Object.assign(new Error(said.trim().split('\n').filter((l) => /FATAL|ERROR|sandbox/i.test(l)).pop()?.slice(0, 300) || e.message), { sandbox: /sandbox/i.test(said) }); } finally { clearTimeout(slow); }
  return { send, listeners, drop, close };
}

/** Opens the first browser that starts. Returns { newPage, close }. */
export async function launch(args = []) {
  const programs = findBrowsers(), failed = [];
  if (!programs.length) throw new Error(NONE);
  // Chrome refuses to start as root with its own sandbox on: that is a container
  const root = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
  for (const program of programs) {
    try { return browser(await start(program, [...args, ...root])); } catch (e) { failed.push({ program, e }); }
  }
  // some Linux systems block that sandbox for downloaded copies
  for (const { program, e } of failed) if (e.sandbox && !root.length) {
    try { const b = browser(await start(program, [...args, '--no-sandbox'])); console.error(`This system blocks the browser's own sandbox, so ${program} runs without it: open only pages you trust.`); return b; } catch { /* the first reason is the useful one */ }
  }
  throw new Error(`Found a browser, but it would not start:\n${failed.map(({ program, e }) => `  ${program}: ${e.message}`).join('\n')}\nIf your agent runs commands in a sandbox, that sandbox often blocks browsers: ask your person to let this command run outside it. CHROME_PATH picks another browser.`);
}

const browser = (pipe) => ({ newPage: (options) => newPage(pipe, options), close: pipe.close });

/** options: width, height, scale (device pixels per CSS pixel), dark, mobile, touch, userAgent */
async function newPage(pipe, { width = 1280, height = 720, scale = 1, dark = false, mobile = false, touch = mobile, userAgent } = {}) {
  const { targetId } = await pipe.send('Target.createTarget', { url: 'about:blank', newWindow: true });
  const { sessionId } = await pipe.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => pipe.send(method, params, sessionId), heard = new Map(), errors = [];
  /** Calls f for every event of that name; returns a function that stops it. */
  const on = (method, f) => { if (!heard.has(method)) heard.set(method, new Set()); heard.get(method).add(f); return () => heard.get(method).delete(f); };
  const listen = (msg) => { if (msg.sessionId === sessionId) for (const f of [...heard.get(msg.method) || []]) f(msg.params); };
  pipe.listeners.add(listen);
  on('Inspector.targetCrashed', () => pipe.drop(sessionId, 'The page crashed.'));
  on('Page.javascriptDialogOpening', ({ type }) => { send('Page.handleJavaScriptDialog', { accept: type === 'beforeunload' }).catch(() => {}); });
  // errors: { thrown, text }, thrown for a script error, otherwise what the page or the browser wrote as an error
  on('Runtime.exceptionThrown', ({ exceptionDetails: d }) => errors.push({ thrown: true, text: (d.exception?.description ?? String(d.exception?.value ?? d.text)).split('\n    at ')[0] }));
  on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push({ thrown: false, text: args.map((a) => a.value ?? a.description ?? '').join(' ') }); });
  on('Log.entryAdded', ({ entry }) => { if (entry.level === 'error') errors.push({ thrown: false, text: entry.text }); });
  await Promise.all([
    ...['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable'].map((m) => send(m)),
    send('Emulation.setDeviceMetricsOverride', { width, height, screenWidth: width, screenHeight: height, deviceScaleFactor: scale, mobile }),
    send('Emulation.setTouchEmulationEnabled', { enabled: touch }), send('Emulation.setFocusEmulationEnabled', { enabled: true }),
    send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }] }),
    ...(userAgent ? [send('Emulation.setUserAgentOverride', { userAgent })] : []),
    pipe.send('Browser.setDownloadBehavior', { behavior: 'deny' }),
  ]);

  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  /** Runs a function, or code as text, in the page and returns what it returns. */
  const evaluate = async (code, arg) => {
    const { result, exceptionDetails: d } = await send('Runtime.evaluate', { expression: typeof code === 'function' ? `(${code})(${JSON.stringify(arg)})` : code, returnByValue: true, awaitPromise: true, userGesture: true });
    if (d) throw new Error((d.exception?.description ?? String(d.exception?.value ?? d.text)).split('\n    at ')[0]);
    return 'unserializableValue' in result ? Number(result.unserializableValue) : result.value;
  };
  /** Waits until that function or code gives something true, and returns it. */
  const waitFor = async (code, arg, { timeout = 30000, message = 'The page was not ready in time.' } = {}) => {
    for (const end = Date.now() + timeout; ;) { const v = await evaluate(code, arg); if (v) return v; if (Date.now() > end) throw new Error(message); await wait(50); }
  };
  /** Opens an address and waits for it to load. Returns the server's status, or 0 for a file. */
  const arrive = async (begin, url, { until = 'load', timeout = 60000 } = {}) => {
    let status = 0, main, stop, late;
    const off = on('Network.responseReceived', (r) => { if (r.type === 'Document' && r.loaderId === r.requestId && (!main || r.loaderId === main)) status = r.response.status; });
    const loaded = new Promise((done, fail) => { stop = on(until === 'load' ? 'Page.loadEventFired' : 'Page.domContentEventFired', done); late = setTimeout(() => fail(new Error(`${url} did not finish loading in ${timeout / 1000} seconds.`)), timeout); });
    loaded.catch(() => {});
    try {
      const r = await begin(); main = r?.loaderId;
      if (r?.errorText) throw new Error(`${url} did not open: ${r.errorText}`);
      await loaded;
    } finally { off(); stop(); clearTimeout(late); }
    return status;
  };
  const goto = (url, options) => arrive(() => send('Page.navigate', { url }), url, options);
  const reload = (options) => arrive(() => send('Page.reload'), 'The page', options);
  /** Writes html as the page's whole content. */
  const setContent = async (html) => { await evaluate((h) => { document.open(); document.write(h); document.close(); }, html); await waitFor("document.readyState === 'complete'"); };
  const fontsReady = () => evaluate('document.fonts.ready.then(() => true)');
  /** An element's place on the whole page, in CSS pixels, widened to whole ones. */
  const box = (selector) => evaluate((s) => {
    const el = document.querySelector(s); if (!el) return null;
    const b = el.getBoundingClientRect(), x = Math.floor(b.x + scrollX + 1e-3), y = Math.floor(b.y + scrollY + 1e-3);
    return { x, y, width: Math.ceil(b.right + scrollX - 1e-3) - x, height: Math.ceil(b.bottom + scrollY - 1e-3) - y };
  }, selector);
  /**
   * A PNG of the window, or of clip ({ x, y, width, height } on the whole page), or of the full page. transparent leaves
   * out the browser's white ground; css draws one pixel per CSS pixel whatever the scale. Saves it to path, returns it.
   */
  const screenshot = async ({ path, clip, full = false, transparent = false, css = false } = {}) => {
    await fontsReady();
    const { cssVisualViewport: v, cssContentSize: all } = await send('Page.getLayoutMetrics');
    const area = clip ?? (full ? { x: 0, y: 0, width: Math.ceil(all.width), height: Math.ceil(all.height) } : { x: v.pageX, y: v.pageY, width, height });
    const inside = area.x >= v.pageX && area.y >= v.pageY && area.x + area.width <= v.pageX + width && area.y + area.height <= v.pageY + height;
    if (transparent) await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { ...area, scale: css ? 1 / scale : 1 }, captureBeyondViewport: !inside });
    if (transparent) await send('Emulation.setDefaultBackgroundColorOverride', {});
    const picture = Buffer.from(data, 'base64');
    if (path) writeFileSync(path, picture);
    return picture;
  };
  /** Answers every request itself: answer(path) returns { type, body }, or nothing for "not found". */
  const serve = async (answer) => {
    on('Fetch.requestPaused', async ({ requestId, request }) => {
      let r; try { r = await answer(new URL(request.url).pathname); } catch { /* not found */ }
      send('Fetch.fulfillRequest', { requestId, responseCode: r ? 200 : 404, responseHeaders: r ? [{ name: 'content-type', value: r.type }] : [], body: r ? Buffer.from(r.body).toString('base64') : '' }).catch(() => {});
    });
    await send('Fetch.enable');
  };
  /** Runs a function in every page opened from now on, before the page's own scripts. */
  const before = (f, arg) => send('Page.addScriptToEvaluateOnNewDocument', { source: `(${f})(${JSON.stringify(arg)})` });
  const close = async () => { await pipe.send('Target.closeTarget', { targetId }); pipe.listeners.delete(listen); pipe.drop(sessionId, 'The page is closed.'); };
  return { send, on, errors, wait, evaluate, waitFor, goto, reload, setContent, fontsReady, box, screenshot, serve, before, close };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const [first] = findBrowsers();
  if (first) console.log(first); else { console.error(NONE); process.exitCode = 1; }
}
