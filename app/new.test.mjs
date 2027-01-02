// Tasks, the gallery, the phone (against a local stand-in for Telegram) and the English texts. Nothing leaves this computer.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url';
import { reasonToAsk, canDelegate } from './policy.mjs'; import { tasks, change } from './tasks.mjs'; import * as works from './works.mjs'; import { WORDS, inEnglish } from './public/en.js'; import { GROUPS } from './public/video.js';
let bad = 0, n = 0; const ok = (name, x) => { n++; if (!x) { bad++; console.log('FAIL', name); } }, fails = f => { try { f(); return false; } catch { return true; } };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'desk-test-')), wait = ms => new Promise(r => setTimeout(r, ms));
async function until(f) { for (let i = 0; i < 750; i++) { if (f()) return true; await wait(20); } return false; }
try {
  // tasks
  const tf = path.join(T, 'TASKS.md'), a = { date: '2030-01-03', project: 'Shop', task: 'launch' };
  change(tf, { op: 'add', ...a }); ok('added', tasks(tf).length === 1); ok('same twice refused', fails(() => change(tf, { op: 'add', ...a })));
  change(tf, { op: 'add', task: 'a | b\n| x | y |' }); ok('no broken rows', tasks(tf).length === 2 && !tasks(tf)[1].task.includes('|'));
  { const d = { ...a, task: 'undo me' }; change(tf, { op: 'add', ...d }); change(tf, { op: 'done', ...d }); const s = tasks(tf).find(t => t.task === 'undo me').state; change(tf, { op: 'remove', ...d }); change(tf, { op: 'add', ...d, state: s }); ok('undo of a deleted done task keeps it done', tasks(tf).find(t => t.task === 'undo me').done); change(tf, { op: 'remove', ...d }); }
  ok('bad date refused', fails(() => change(tf, { op: 'add', task: 'q', date: '2030-02-31' })));
  change(tf, { op: 'done', ...a }); ok('done', tasks(tf)[0].done); change(tf, { op: 'open', ...a }); ok('open again', !tasks(tf)[0].done);
  change(tf, { op: 'edit', was: a, ...a, task: 'launch 2' }); ok('edited', tasks(tf)[0].task === 'launch 2'); change(tf, { op: 'remove', ...a, task: 'launch 2' }); ok('removed', tasks(tf).length === 1);
  // gallery: only known kinds of files, only inside work/
  const W = path.join(T, 'work'), db = works.store(path.join(T, 'works.json')); fs.mkdirSync(path.join(W, 'P', 'legal'), { recursive: true }); fs.writeFileSync(path.join(W, 'P', 'legal', 'a.md'), 'x'); fs.writeFileSync(path.join(T, 'secret.md'), 's'); fs.writeFileSync(path.join(W, 'P', '.env'), 's'); fs.writeFileSync(path.join(W, 'P', 'x.js'), 's');
  ok('found', works.resolve(W, 'P/legal/a.md')); for (const p of ['../secret.md', 'P/../../secret.md', '..\\secret.md', 'P/.env', 'P/x.js', T + '/secret.md', 'C:secret.md', 'P/legal/a.md:x.md', '\\\\host\\s\\a.md', 'P/legal', '', null, ['a'], 'a\0.md']) ok('closed: ' + p, !works.resolve(W, p));
  try { fs.symlinkSync(T, path.join(W, 'P', 'out'), 'junction'); ok('link out of work', !works.resolve(W, 'P/out/secret.md')); } catch {}
  ok('listed', works.list(W, db, ['legal']).length === 1); works.judge(W, db, { file: 'P/legal/a.md', verdict: 'ok' }); ok('approved', works.list(W, db)[0].state === 'ok');
  fs.utimesSync(path.join(W, 'P', 'legal', 'a.md'), 1, 1); ok('a changed file is new again', works.list(W, db)[0].state === 'new' && works.list(W, db)[0].again);
  // phone
  const sent = [], queue = []; let id = 0, mid = 100;
  const tg = http.createServer((q, s) => { let b = ''; q.on('data', d => b += d).on('end', async () => { const m = q.url.split('/').pop(), body = JSON.parse(b || '{}'); let result = true;
    if (!q.url.startsWith('/bot123456789:' + 'A'.repeat(35))) { s.end(JSON.stringify({ ok: false, error_code: 401, description: 'no' })); return; }
    if (m === 'getMe') result = { username: 'test_bot' }; else if (m === 'getUpdates') { for (let i = 0; i < 20 && !queue.length; i++) await wait(10); result = queue.splice(0); } else { sent.push({ m, ...body }); if (m === 'sendMessage') result = { message_id: ++mid }; }
    s.end(JSON.stringify({ ok: true, result })); }); });
  await new Promise(r => tg.listen(0, '127.0.0.1', r)); process.env.DESK_TG_BASE = `http://127.0.0.1:${tg.address().port}`;
  const { createPhone, redact } = await import('./phone.mjs'), got = [], pf = path.join(T, 'phone.secret.json');
  const phone = createPhone({ file: pf, log() {}, t: s => s, onAnswer: (c, i, x) => { got.push([c, i, x]); phone.closed(i); return true; }, status: async () => 'SUMMARY' });
  const me = { id: 7, first_name: 'Sara' }, chat = { id: 7, type: 'private' }, msg = (text, from = me, c = chat) => queue.push({ update_id: ++id, message: { text, from, chat: c } }), tap = (data, from = me, c = chat) => queue.push({ update_id: ++id, callback_query: { id: String(id), data, from, message: { message_id: mid, chat: c } } });
  const last = () => sent.findLast(x => x.m === 'sendMessage'), keys = () => last().reply_markup?.inline_keyboard.flat() || [], key = k => keys().find(x => x.callback_data.startsWith(k))?.callback_data;
  let e = ''; try { await phone.setup('nonsense'); } catch (x) { e = x.message; } ok('bad token refused', e); try { e = ''; await phone.setup('123456789:' + 'B'.repeat(35)); } catch (x) { e = x.message; } ok('token Telegram refuses', e && !phone.view().set);
  await phone.setup('123456789:' + 'A'.repeat(35)); const code = phone.view().code; ok('code shown', /^\d{8}$/.test(code)); ok('token never shown', !JSON.stringify(phone.view()).includes('AAAA'));
  msg('00000000', { id: 9 }, { id: 9, type: 'private' }); msg(code, { id: 9 }, { id: -5, type: 'group' }); await wait(300); ok('wrong code or a group does not pair', !phone.on);
  msg(code); ok('paired', await until(() => phone.on)); msg('اليوم'); ok('summary', await until(() => last()?.text === 'SUMMARY'));
  const before = sent.length; msg('اليوم', { id: 9 }, { id: 9, type: 'private' }); await wait(300); ok('strangers get nothing', sent.length === before);
  const ask = async (i, reason, detail, more = {}) => phone.ask('c1', 'title', { id: i, reason, detail, note: '', ...more }, 'Bash');
  await ask('a1', 'تركيب مكتبة جديدة', 'npm i x'); tap(key('y')); ok('approved', await until(() => got.some(x => x[1] === 'a1' && x[2].allow)));
  await ask('a2', 'حذف', 'rm -rf build'); const y = key('y'); tap(y, { id: 9 }, { id: 9, type: 'private' }); await wait(250); ok('stranger cannot approve', !got.some(x => x[1] === 'a2'));
  tap(y); tap(y); await wait(300); ok('serious: two quick taps are not enough', !got.some(x => x[1] === 'a2')); tap(y.replace('y', 'Y') + ':0000'); await wait(150); ok('made-up confirmation refused', !got.some(x => x[1] === 'a2')); tap(sent.findLast(x => x.m === 'editMessageReplyMarkup').reply_markup.inline_keyboard[0][0].callback_data); ok('the new button approves', await until(() => got.some(x => x[1] === 'a2' && x[2].allow)));
  tap(y); await wait(200); ok('an old button does nothing', got.filter(x => x[1] === 'a2').length === 1);
  await ask('a3', 'ملف فيه مفاتيح أو كلمات سر', 'cat TOPSECRET'); ok('secrets stay on the computer', !key('y') && !last().text.includes('TOPSECRET')); await ask('a4', 'حذف', 'x'.repeat(3500)); ok('too long: no approval', !key('y')); await ask('a5', 'نشر', 'deploy --token=abc123456'); ok('hidden part: no approval', !key('y') && !last().text.includes('abc123456'));
  const y5 = keys()[0].callback_data.replace(/^n/, 'y'); tap(y5); tap(y5); await wait(300); ok('made-up button refused', !got.some(x => x[1] === 'a5')); tap(keys()[0].callback_data); ok('rejected', await until(() => got.some(x => x[1] === 'a5' && !x[2].allow)));
  for (const [i, d] of [['h1', 'ls \u202Erm -rf x'], ['h2', 'ls\u200B x'], ['h3', 'ls' + '\n'.repeat(40) + 'git push'], ['h4', 'ls' + ' '.repeat(200) + '; git push']]) { await ask(i, 'نشر', d); ok('hidden text: no approval ' + i, !key('y')); } await ask('h5', 'نشر', 'git push\n  origin main'); ok('ordinary text can be approved', key('y')); ok('shown as code', last().text.slice(last().entities[0].offset).startsWith('git push\n  origin main'));
  e = ''; try { await phone.setup('123456789:' + 'A'.repeat(35)); } catch (x) { e = x.message; } ok('a paired phone cannot be replaced', e && phone.on); ok('token is not readable in the file', !fs.readFileSync(pf, 'utf8').includes('AAAA'));
  await ask('q1', '', '', { questions: [{ question: 'Which?', options: [{ label: 'One' }, { label: 'Two' }] }] }); tap(key('o')); ok('question answered', await until(() => got.some(x => x[1] === 'q1' && x[2].answers?.['Which?'] === 'One')));
  ok('redact', !/sk-ant|hunter2/.test(redact('k=sk-' + 'ant-abcdefghijklmnopqrst password: hunter2'))); ok('pairing survives a restart', createPhone({ file: pf, log() {}, t: s => s, onAnswer() {}, status() {} }).on); phone.off(); ok('off forgets the token', !phone.on && !fs.existsSync(pf)); tg.close(); tg.closeAllConnections();
  for (const [t, i] of [['Write', { file_path: path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'lead.json'), content: '{"on":true}' }], ['Bash', { command: 'curl -X POST localhost:4747/api/lead -d x' }], ['Bash', { command: 'echo 1 > app/data/lead.json' }]]) { const r = reasonToAsk(t, i); ok('an agent cannot turn on the switch: ' + t, r && !canDelegate(r)); }
  // every Arabic text of the page has an English one
  const P = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public'), AR = /[\u0600-\u06FF]/, all = new Set(GROUPS.flatMap(g => [g.label, ...g.items.flatMap(i => [i[1], i[2]])]));
  for (const f of ['app.js', 'pages.js', 'videobar.js', 'mentions.js', 'office.js', 'look.js']) { const s = fs.readFileSync(path.join(P, f), 'utf8');
    for (const m of s.matchAll(/\b(?:T|tr)\('((?:[^'\\]|\\.)*)'\)/g)) all.add(m[1]); if (f === 'look.js') for (const m of s.matchAll(/name: '([^']+)'/g)) all.add(m[1]);
    for (let i = -1; (i = s.indexOf('T`', i + 1)) >= 0;) { let j = i + 2, k = '', v = 0; while (s[j] !== '`') if (s[j] === '$' && s[j + 1] === '{') { let d = 1; j += 2; k += `{${v++}}`; while (d) { if (s[j] === '{') d++; if (s[j] === '}') d--; j++; } } else k += s[j++]; all.add(k); } }
  for (const m of fs.readFileSync(path.join(P, 'index.html'), 'utf8').matchAll(/>([^<>]+)<|(?:label|placeholder|title)="([^"]+)"/g)) all.add((m[1] || m[2]).trim());
  for (const f of ['policy.mjs', 'phone.mjs', 'tasks.mjs', 'works.mjs']) for (const m of fs.readFileSync(path.join(P, '..', f), 'utf8').matchAll(/(?:return|Error\(|t\(|\?|:|=>|=|,|\]) ?'([^'\n]*[\u0600-\u06FF][^'\n]*)'/g)) all.add(m[1]);
  for (const k of all) if (AR.test(k) && !/^(مفتوحة|# )/.test(k)) ok('English for: ' + k, Object.hasOwn(WORDS, k)); ok('names stay', inEnglish('أمر مش معروف: foo') === 'Unknown command: foo');
} finally { fs.rmSync(T, { recursive: true, force: true }); }
console.log(`${n - bad}/${n} new`); process.exit(bad ? 1 : 0);
