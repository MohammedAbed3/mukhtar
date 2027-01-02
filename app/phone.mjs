// Approvals on the owner's phone through their own Telegram bot. This computer only calls out to api.telegram.org: no port is opened
// and nobody can reach the page. One private chat is paired with a code; messages from anyone else are ignored.
import fs from 'node:fs'; import path from 'node:path'; import { randomInt, randomBytes, timingSafeEqual, createCipheriv, createDecipheriv } from 'node:crypto';
const LOCAL = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.DESK_TG_BASE || '') ? process.env.DESK_TG_BASE : null, BASE = LOCAL || 'https://api.telegram.org', LIMIT = 3000;
// What the owner must see on the computer: secrets and this page's own settings. Serious actions need a second tap.
const PC_ONLY = /مفاتيح|كلمات سر|إعدادات|محمية|تعذّر/, SERIOUS = /حذف|نشر|رفع|إرسال|دفع|اتصال|قاعدة بيانات|GitHub|Git\b|بالويندوز|حسابات|مش معروف|ما انفحص|ما قدرت/;
const HIDE = /\b(sk-[\w-]{16,}|gh[opsu]_\w{20,}|github_pat_\w+|AIza[\w-]{30,}|\d{8,10}:[\w-]{30,}|eyJ[\w-]+\.[\w-]+\.[\w-]+)|((?:password|passwd|pwd|token|secret|api[_-]?key|authorization)["']?\s*[:=]\s*(?:bearer\s+)?)("[^"]*"|'[^']*'|\S+)/gi;
export const redact = s => String(s || '').replace(HIDE, (m, a, b) => b ? `${b}•••` : '•••');

// Characters that hide or turn around part of a text, and gaps that push it out of sight.
const TRICK = /[^\P{C}\n\t]|[\u2028\u2029\u2800\u3164\u115F\u1160\uFFA0]|\n(\s*\n){4}|[^\S\n]{60}/u;
// The token is kept encrypted, with the key in a file beside it, so a wide search through files does not print it.
function read(file) { const b = Buffer.from(fs.readFileSync(file, 'utf8'), 'base64'), d = createDecipheriv('aes-256-gcm', fs.readFileSync(file + '.key'), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString()); }
function write(file, data) { fs.mkdirSync(path.dirname(file), { recursive: true }); let k; try { k = fs.readFileSync(file + '.key'); } catch { k = randomBytes(32); fs.writeFileSync(file + '.key', k, { mode: 0o600 }); }
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', k, iv), x = Buffer.concat([c.update(JSON.stringify(data)), c.final()]); fs.writeFileSync(file, Buffer.concat([iv, c.getAuthTag(), x]).toString('base64'), { mode: 0o600 }); }

export function createPhone({ file, log, t, onAnswer, status }) {
  let S = {}; try { S = read(file); } catch {}
  let code = null, loop = 0, error = '', stop = null; const open = new Map(); // key -> request shown on the phone
  const save = () => { write(file, S); };
  const safe = e => String(e?.message || e).replaceAll(S.token || '\0', '•••').slice(0, 200);
  async function call(method, body, ms = 20000, signal) {
    const r = await fetch(`${BASE}/bot${S.token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), redirect: 'error', signal: AbortSignal.any([AbortSignal.timeout(ms), ...(signal ? [signal] : [])]) });
    const j = await r.json(); if (!j.ok) throw Object.assign(new Error(j.description || r.status), { code: j.error_code }); return j.result;
  }
  const say = (text, keys, entities) => call('sendMessage', { chat_id: S.chat, text: text.slice(0, 4000), ...(entities ? { entities } : {}), link_preview_options: { is_disabled: true }, ...(keys ? { reply_markup: { inline_keyboard: keys } } : {}) });
  const quiet = p => p.catch(e => log('phone', safe(e)));
  const btn = (text, data) => ({ text, callback_data: data });

  async function poll(id) {
    let wait = 2000;
    while (id === loop && S.token) {
      stop = new AbortController();
      try {
        const list = await call('getUpdates', { offset: S.offset || 0, timeout: 50, allowed_updates: ['message', 'callback_query'] }, 65000, stop.signal); if (id !== loop) return;
        error = ''; wait = 2000;
        for (const u of list) { S.offset = u.update_id + 1; save(); try { await take(u); } catch (e) { log('phone', safe(e)); } }
      } catch (e) {
        if (id !== loop) return; error = e.code === 401 ? 'token' : e.code === 409 ? 'busy' : 'net';
        if (e.code === 401) return; await new Promise(r => setTimeout(r, wait)); wait = Math.min(wait * 2, 60000);
      }
    }
  }
  const start = () => { loop++; stop?.abort(); if (S.token) poll(loop); };
  const mine = (from, chat) => S.chat && chat?.type === 'private' && chat.id === S.chat && from?.id === S.user;

  async function take(u) {
    const q = u.callback_query, m = u.message;
    if (q) { if (!mine(q.from, q.message?.chat)) return; return press(q); }
    if (!m?.text || m.chat?.type !== 'private') return;
    if (!S.chat) { // pairing: the code is shown only on the computer
      if (!code || Date.now() > code.until) return;
      const a = Buffer.from(m.text.replace(/^\/start\s*/, '').trim().padEnd(8).slice(0, 8)), b = Buffer.from(code.value.padEnd(8));
      if (a.length !== b.length || !timingSafeEqual(a, b)) { if (++code.tries >= 5) code = null; return; }
      code = null; S.chat = m.chat.id; S.user = m.from.id; S.name = String(m.from.first_name || '').slice(0, 40); save(); log('phone', 'paired');
      return say(t('تمام، الجوال انربط. أي إشي بدو موافقتك بيوصلك هون.'));
    }
    if (!mine(m.from, m.chat)) return;
    return say(/^\/?(status|وضع|اليوم|today)/i.test(m.text.trim()) ? await status() : t('من هون بتقدر توافق أو ترفض بس. اكتب "اليوم" عشان أبعتلك الملخص.'));
  }
  async function press(q) {
    const [act, key, n] = String(q.data || '').split(':'), r = open.get(key), at = { chat_id: S.chat, message_id: q.message.message_id };
    quiet(call('answerCallbackQuery', { callback_query_id: q.id, ...(r ? {} : { text: t('هالطلب خلص.') }) }));
    if (!r) return quiet(call('editMessageReplyMarkup', { ...at, reply_markup: { inline_keyboard: [] } }));
    if (act === 'y' && !r.can) return;
    if (act === 'y' && r.serious) { r.sure = randomBytes(5).toString('hex'); return call('editMessageReplyMarkup', { ...at, reply_markup: { inline_keyboard: [[btn(t('أكيد، نفّذ'), `Y:${key}:${r.sure}`), btn(t('رجوع'), `b:${key}`)]] } }); }
    if (act === 'b') { r.sure = null; return call('editMessageReplyMarkup', { ...at, reply_markup: { inline_keyboard: r.keys } }); }
    const answer = act === 'n' ? { allow: false } : act === 'y' || act === 'Y' && r.can && r.sure && n === r.sure ? { allow: true } : act === 'o' && r.ask.questions?.[0].options[+n] ? { allow: true, answers: { [r.ask.questions[0].question]: r.ask.questions[0].options[+n].label } } : null;
    if (!answer) return;
    r.by = act === 'n' ? t('رفضته من الجوال') : act === 'o' ? `${t('جوابك')}: ${r.ask.questions[0].options[+n].label}` : t('وافقت عليه من الجوال');
    if (!onAnswer(r.chat, r.ask.id, answer)) closed(r.ask.id, t('هالطلب خلص.'));
  }
  function closed(id, text) { for (const [key, r] of open) if (r.ask.id === id) { open.delete(key); if (r.message) quiet(call('editMessageText', { chat_id: S.chat, message_id: r.message, text: `${r.text}\n\n— ${r.by || text}`.slice(0, 4000), link_preview_options: { is_disabled: true } })); } }

  start();
  return {
    get on() { return !!(S.token && S.chat); },
    view: () => ({ set: !!S.token, bot: S.bot || '', paired: !!S.chat, name: S.name || '', code: !S.chat && code && Date.now() < code.until ? code.value : '', error, done: S.done !== false, daily: S.daily !== false }),
    async setup(token) {
      if (S.chat) throw new Error('افصل الجوال الحالي أول.');
      token = String(token || '').trim(); if (!/^\d{6,12}:[\w-]{30,60}$/.test(token)) throw new Error('هذا مش رمز بوت. انسخه كامل من BotFather.');
      const before = S; loop++; stop?.abort(); S = { token };
      try { S.bot = (await call('getMe')).username; } catch (e) { const bad = e.code === 401 || e.code === 404; S = before; start(); throw new Error(bad ? 'تيليجرام ما قبل الرمز. تأكد إنك نسخته كامل.' : 'ما قدرت أوصل لتيليجرام. افحص الإنترنت وجرّب مرة ثانية.'); }
      try { await call('deleteWebhook', { drop_pending_updates: true }); } catch {}
      code = { value: String(randomInt(1e7, 1e8)), until: Date.now() + 10 * 60000, tries: 0 }; save(); start();
    },
    newCode() { if (!S.token || S.chat) throw new Error('bad state'); code = { value: String(randomInt(1e7, 1e8)), until: Date.now() + 10 * 60000, tries: 0 }; },
    off() { if (S.chat) quiet(say(t('انفصل هالجوال عن المختار. إذا مش إنت اللي فصلته، افحص جهازك.'))); loop++; stop?.abort(); S = {}; code = null; open.clear(); for (const f of [file, file + '.key']) fs.rmSync(f, { force: true }); },
    prefs({ done, daily }) { if (typeof done === 'boolean') S.done = done; if (typeof daily === 'boolean') S.daily = daily; save(); },
    test: () => say(t('وصلت. الجوال مربوط مزبوط.')),
    /** Shows a request on the phone. It can be approved there only when all of it is visible. */
    async ask(chat, title, ask, name) {
      if (!this.on) return;
      const key = randomBytes(6).toString('hex'), pc = PC_ONLY.test(ask.reason || ''), q = ask.questions, one = q?.length === 1 && !q[0].multiSelect && q[0].options?.length ? q[0] : null;
      const detail = pc ? '' : redact(q ? q.map(x => [x.question, ...(x.options || []).map(o => `• ${o.label}${o.description ? `: ${o.description}` : ''}`)].join('\n')).join('\n\n') : ask.detail), whole = detail.length <= LIMIT && (ask.detail || '').length < 6000 && (!!q || detail === (ask.detail || '')) && redact(ask.note) === String(ask.note || ''), odd = TRICK.test([detail, ask.note, title, name, JSON.stringify(q || '')].join(' ').replaceAll('\r\n', '\n'));
      const can = !q && !pc && whole && !odd, shownPart = detail.slice(0, LIMIT);
      const text = [`${t(q ? 'سؤال إلك' : 'بدها موافقتك')}: ${name}`, title, ask.reason && `${t('السبب')}: ${t(ask.reason)}`, ask.note && redact(ask.note), shownPart,
        pc ? t('هذا ما بينوافق عليه إلا من الجهاز.') : odd ? t('في رموز مخفية أو فراغات كبيرة بالطلب، فالموافقة عليه من الجهاز بس.') : !whole ? t('الطلب طويل، فالموافقة عليه من الجهاز بس.') : q && !one ? t('جاوب عليه من الجهاز.') : ''].filter(Boolean).join('\n\n');
      const from = text.lastIndexOf(shownPart), code = !q && shownPart ? [{ type: 'pre', offset: from, length: shownPart.length }] : undefined;
      const keys = [...(one && !odd ? one.options.slice(0, 8).map((o, i) => [btn(o.label.slice(0, 60), `o:${key}:${i}`)]) : []), [...(can ? [btn(t('موافق'), `y:${key}`)] : []), btn(t(q ? 'تجاهل السؤال' : 'مرفوض'), `n:${key}`)]];
      const r = { chat, ask, text, keys, can, serious: SERIOUS.test(ask.reason || '') }; open.set(key, r);
      try { r.message = (await say(text, keys, code)).message_id; if (!open.has(key)) quiet(call('editMessageReplyMarkup', { chat_id: S.chat, message_id: r.message, reply_markup: { inline_keyboard: [] } })); } catch (e) { open.delete(key); log('phone', safe(e)); }
    },
    closed: id => closed(id, t('انحسم من الجهاز أو خلص وقته')),
    finished(title, name) { if (this.on && S.done !== false) quiet(say(`${t('خلص الشغل')}: ${title}\n${name}`)); },
    async morning(day) { if (!this.on || S.daily === false || S.sent === day) return; try { await say(await status()); S.sent = day; save(); } catch (e) { log('phone', safe(e)); } },
  };
}
