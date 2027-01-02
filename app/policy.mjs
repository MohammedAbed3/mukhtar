// What runs without asking the owner, and what waits for them.
// Ordinary work passes. Anything that publishes, sends, pays, deletes, touches secrets, or changes this page or the
// agents' own rules asks. Unknown commands ask too. This is a list of rules, not a sandbox.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DESK = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Two choices of the owner in desk.config.json (agents cannot change that file without asking): trustSkills = scripts in skills/ run unread,
// unknownToAssistant = the assistant may decide unknown commands when the owner is away.
const CONFIG = (() => { try { return JSON.parse(fs.readFileSync(path.join(DESK, 'desk.config.json'), 'utf8')); } catch { return {}; } })();
// The page's own address: a command that talks to it could press the owner's buttons.
const PAGE = new RegExp(`(^|\\D)0*${Number(process.env.DESK_PORT || CONFIG.port || 4747)}(\\D|$)|(localhost|127\\.[\\d.]+|::1\\]):(?!\\d+(?![\\d"'$\`+{\\\\]))\\S`, 'i'); // also a port that is not written as a plain number
const norm = p => path.resolve(DESK, String(p || '').replace(/^~(?=[\\/]|$)/, os.homedir()).replace(/^\/([a-z])\//i, '$1:/')).replace(/\\/g, '/').toLowerCase();
const HOME = norm(os.homedir()), TEMP = norm(os.tmpdir());
const within = (p, dir) => p === dir || p.startsWith(dir + '/');
const real = p => { // resolve links on the nearest existing parent, so a link cannot point a write elsewhere
  let d = path.resolve(p), rest = '';
  for (;;) { try { return norm(path.join(fs.realpathSync.native(d), rest)); } catch { const up = path.dirname(d); if (up === d) return norm(p); rest = path.join(path.basename(d), rest); d = up; } }
};

const SECRET = /(^|[\s\\/"'=*.(@])\.env(?!\.example|\.sample)(\b|\*)|\.ssh\b|\.pem\b|\.p12\b|\.pfx\b|\.key\b|credential|secret|\.claude\.json|id_rsa|id_ed25519|keystore|\.npmrc|\.netrc|hosts\.yml|\.muk|login data|cookies\b.*(chrome|edge)/i;
const PROTECTED = /\.claude\b|claude\.md\b|start menu|startup\b|\.git[\\/]+(hooks|config)|\.bashrc|\.bash_profile|\.profile\b|powershell_profile|\.gitconfig|[\\/]windows[\\/]|program files|programdata/i;
const OWN_APP = new RegExp(path.basename(DESK).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\\\/]+(app\\b|desk\\.config)', 'i'); // this page's own code, wherever the folder was cloned
const GUARDED = { test: t => PROTECTED.test(t) || OWN_APP.test(t) };

// This page's own code and settings, found by where a path really leads, not by how it is written.
const ROOT = norm(DESK), APP = `${ROOT}/app`, both = (p, test) => test(p) || test(real(p));
const ownPath = p => both(p, x => within(x, APP) || x === `${ROOT}/desk.config.json`);
// Scripts of the desk run without a question, so changing them is a question.
const ownScript = p => both(p, x => x === `${ROOT}/setup.mjs` || x === `${ROOT}/package.json` || (within(x, `${ROOT}/skills`) || within(x, `${ROOT}/tools`)) && /\.(py|mjs|cjs|js|ts|sh|ps1|bat|cmd|json)$/.test(x));
// A folder that holds such scripts, as the target of a copy or an unpacked archive.
const ownFolder = p => both(p, x => x === ROOT || (within(x, `${ROOT}/skills`) || within(x, `${ROOT}/tools`)) && !/\.\w+$/.test(x));
const unix = p => p.replace(/^\/([a-z])(?=\/|$)/i, '$1:/');
const resolveIn = (dir, w) => norm(path.resolve(dir, unix(w.replace(/^(\$HOME|\$\{HOME\}|\$env:USERPROFILE|~)(?=[\\/]|$)/i, os.homedir()).replace(/^(\$PWD|\$\{PWD\}|\$\(pwd\)|`pwd`)(?=[\\/]|$)/i, '.'))));
const WRITES = /open\([^)\n]*['"][waxr]b?\+?['"]|write|copy|move|rename|replace\(|extract|symlink|truncate|unpack/i;
// Code: every text in quotes is tried as a path.
function ownCode(text, dir) {
  if (within(norm(dir), ROOT) && /\b(policy|server|route|manager)(\.test)?\.mjs\b|desk\.config/i.test(text)) return true;
  if (norm(dir) === ROOT && /(^|[^\w.-])(\.[\\/]+)?app['"]?\s*([\\/]|,|\))/i.test(text)) return true;
  const writes = WRITES.test(text);
  return text.split(/['"`\n]/).some(s => /^[\w.~$:{}\\/ -]{2,200}$/.test(s) && /[\\/.]/.test(s) && (ownPath(resolveIn(dir, s)) || writes && (ownScript(resolveIn(dir, s)) || /[\\/]/.test(s) && ownFolder(resolveIn(dir, s)))));
}
// What a command may write to: redirect targets always, and every argument unless the command only reads.
const READS = /^(ls|dir|cat|head|tail|less|more|wc|grep|egrep|rg|find|echo|printf|cd|pushd|popd|pwd|sort|uniq|cut|tr|diff|cmp|stat|file|du|df|which|where|jq|test|\[|basename|dirname|realpath|nl|awk|gawk|sed|export|set|sha\d+sum|md5sum)$/i;
const COPIES = /^(cp|mv|tee|tar|unzip|gunzip|touch|Copy-Item|Move-Item|New-Item|Expand-Archive|Set-Content|Add-Content|Out-File)$/i;
function redirects(seg) { // targets of > and >>, also when written as x>y or with quotes inside
  let q = '', s = ''; for (const ch of seg) { if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; s += !q && ch === '>' ? ' \u0002 ' : ch; }
  const w = words(s); return w.filter((x, i) => i && w[i - 1] === '\u0002' && x !== '\u0002' && !/^&/.test(x));
}
const expand = (w, vars) => { // values of variables set in the same command
  let out = [w]; for (let n = 0; n < 3; n++) out = out.flatMap(x => { const m = x.match(/\$\{?(\w+)\}?/), v = m && vars.get(m[1].toLowerCase()); return v ? v.slice(0, 50).map(y => x.replace(m[0], () => y)) : [x]; }); return out;
};
/** null, 'own' = touches the desk's own code, 'hidden' = writes to a place that cannot be read from the command. */
function target(seg, low, name, args, dir, vars) {
  const sub = low === 'git' ? args.find((a, i) => !a.startsWith('-') && args[i - 1] !== '-C') || '' : '';
  const reads = (READS.test(low) || /^(Get|Select|Where|ForEach|Sort|Measure|Group|Format|Test|Resolve|Compare|ConvertTo|ConvertFrom|Write|Set-Location)(-|$)/i.test(name) || low === 'git' && /^(log|diff|status|show|blame|ls-files|grep|add|commit|fetch|branch|rev-parse)$/.test(sub))
    && !(low === 'sort' && args.some(a => /^(-\w*o|--output)/.test(a))) && !(low === 'find' && args.some(a => /^-f(print|ls)/.test(a))) && !(low === 'sed' && args.some(a => /^-\w*i|^--in-place|(^|[;\s/\d$}])w\s+\S/.test(a))) && !(/^g?awk$/.test(low) && args.some(a => />/.test(a)));
  const runs = /^(node|python|python3|py|php|npm|npx|pnpm|yarn)$/.test(low), copies = COPIES.test(low) || /^(checkout|restore|stash|apply|switch|archive|clone|worktree)$/.test(sub);
  const to = redirects(seg), rest = reads ? [] : args.filter(a => !/^-\w$|^--[\w-]+$/.test(a)).flatMap(a => [a, a.replace(/^--?[\w-]+[=:]|^of=/, ''), a.replace(/^-[a-z]/i, ''), ...(/^(sed|g?awk)$/.test(low) ? a.split(/[\s'">]+/) : [])]).filter(Boolean);
  const all = l => l.flatMap(w => expand(w, vars)).flatMap(w => /\\[a-z ]/i.test(w) ? [w, w.replace(/\\(?=[a-z ])/gi, '')] : [w]);
  const hit = (w, test) => { const g = w.search(/[*?[{]/); if (g < 0) return test(resolveIn(dir, w)); const base = resolveIn(dir, w.slice(0, g).replace(/[^\\/]*$/, '') || '.'); return base === ROOT || test(base) || test(`${base}/x.py`); };
  const t = all(to), a = all(rest);
  if ([...t, ...a].some(w => hit(w, ownPath)) || [...t, ...(runs ? [] : a)].some(w => hit(w, ownScript)) || copies && a.some(w => hit(w, ownFolder))) return 'own';
  if (/^(tar|unzip)$/.test(low) && !reads && ownFolder(norm(dir)) && !args.some(x => /^-[Cd]$|^--directory/.test(x)) && !/^-?\w*[ct]/.test(args[0] || '')) return 'own';
  if (/^(npx|pnpm|yarn)$/.test(low) && norm(dir) === ROOT && /\s(--(write|fix)|-w)\b/.test(seg)) return 'own';
  if (/^(npm|pnpm|yarn)$/.test(low) && norm(dir) === ROOT && /\bpkg\s+(set|delete)\b/.test(seg)) return 'own';
  return [...t, ...(copies ? a : [])].some(w => /^\$(?!null\b|HOME\b|\{HOME|env:USERPROFILE|PWD\b|\{PWD)|^_$|^_[\\/]/i.test(w)) ? 'hidden' : null;
}

// publish, send, pay, delete, system changes
const IMPORTANT = [
  [/\bgit\b[^|;&\n]*\b(push|clean|reset|restore|rebase|filter-branch|gc|reflog|update-ref|config|remote\s+(add|set-url|remove))\b|\bgit\b[^|;&\n]*\b(checkout|switch)\b[^|;&\n]*(\s--(\s|$)|\s-f\b|\s--force|\s\.(\s|$)|--discard)|\bgit\b[^|;&\n]*\b(branch|tag)\b[^|;&\n]*\s(-d|-D|--delete)\b|\bgit\b[^|;&\n]*\bstash\s+(drop|clear)/i, 'رفع أو تغيير صعب يرجع في Git'],
  [/\b(npm|pnpm|yarn|composer|flutter|dart)\s+(run\s+)?[\w:-]*(publish|deploy|release)|\b(vercel|netlify|firebase|wrangler|railway|flyctl|heroku|surge|fastlane|eas|ngrok|cloudflared)\b|\bsupabase\s+(db\s+(push|reset)|functions\s+deploy|link|secrets)|\b(docker|podman)\b[^|;&\n]*\spush\b|\b(aws|gcloud|gsutil|az|terraform|tofu|kubectl|helm|ansible(-playbook)?|pulumi|doctl|twine)\s+\w|\bcargo\s+publish\b/i, 'نشر'],
  [/\b(ssh|scp|sftp|rsync|ftp|telnet|nc|ncat|sendmail|mailx?|Send-MailMessage)\b/i, 'اتصال أو إرسال لجهاز ثاني'],
  [/\b(curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^|;&\n]*(\s-(d|F|T|u)\b|\s--(data|form|upload|json|post|user)|-X\s*["']?(POST|PUT|PATCH|DELETE)|--request|-Method|-Body|-InFile)/i, 'إرسال بيانات عالنت'],
  [/\bcurl\b[^|;&\n]*\s(-[sSLfkivgGNqnIljJRZaOp0-9#]*[dFTuK]|--config\b)|\bfetch\([^)\n]*,[^)\n]*\b(method|body)\b|\b(urlopen|Request)\([^)\n]*,/, 'إرسال بيانات عالنت'],
  [/\b(requests|httpx|axios|session)\.(post|put|patch|delete)\s*\(|\bsmtplib\b|\bnodemailer\b|urlopen\([^)\n]*data\s*=|method['\"]?\s*[:=]\s*['\"](POST|PUT|PATCH|DELETE)/i, 'إرسال بيانات عالنت'],
  [/\|\s*(sudo\s+)?(ba|z|da)?sh\b|\|\s*(iex|Invoke-Expression|python3?|node)\b|\b(iex|Invoke-Expression|eval)\b|-enc(odedcommand)?\b|base64\s+(-d|--decode)/i, 'تشغيل كود مخفي أو من النت'],
  [/\b(shutil\.rmtree|os\.(remove|unlink|rmdir)|send2trash|Remove-Item|truncate\s+(-s|--size)|Clear-Content|\.unlink\(|rmSync|unlinkSync|rmdirSync|fs\.rm\b|promises\.rm\b|rimraf|del-cli)\b|[.:]Delete\(|\.(unlink|rmdir|rmtree)(Sync)?\s*\(|-delete\b|-exec(dir)?\b/i, 'حذف'],
  [/\b(drop|truncate)\s+(table|database|schema)\b|\bdelete\s+from\b|\bmigrate|\bdb:(wipe|seed)|\b(mysql|psql|mongosh?|redis-cli)\b/i, 'تغيير قاعدة بيانات'],
  [/\b(taskkill|Stop-Process|kill|pkill|shutdown|Restart-Computer|Stop-Computer|reg(\.exe)?\s+(add|delete|import)|Set-ItemProperty|schtasks|Register-ScheduledTask|sc(\.exe)?\s+(config|create|delete|stop)|Stop-Service|setx|icacls|takeown|netsh|Set-ExecutionPolicy|format|diskpart|sudo|runas|Start-Process)\b/i, 'تغيير بالويندوز أو إيقاف برنامج'],
  [/\b(winget|choco|scoop|pip3?|npm|pnpm|yarn|composer)\b[^|;&\n]*\s(uninstall|remove|rm|un)\b|\bmsiexec\b/i, 'حذف'],
  [/\b(npm|pnpm|yarn|gh|composer)\b[^|;&\n]*\s(login|adduser|token|owner|access|unpublish|deprecate)\b/i, 'حسابات وصلاحيات'],
  [/\b(winget|choco|scoop)\b|\bpip3?\s+install|\b(npm|pnpm|yarn)\b[^|;&\n]*\s(-g|--global)\b/i, 'تركيب برنامج عالجهاز'],
  [/\b(stripe|paypal|twilio|sendgrid|resend|mailgun)\b/i, 'دفع أو إرسال رسائل'],
];

const PLAIN = new Set(`ls dir cat head tail less more wc grep egrep rg find sed awk gawk echo printf cd pushd popd pwd mkdir touch sort uniq cut tr diff cmp comm stat file du df date
 which where whoami uname hostname test [ [[ true false sleep export set local read basename dirname realpath readlink tee xargs seq jq nl paste column fold rev od xxd md5sum sha1sum sha256sum cygpath
 time timeout wait if then else elif fi for while until do done case esac in { } ( ) ! function return break continue exit : tar unzip zip gzip gunzip cp mv type
 ffmpeg ffprobe magick tsc eslint prettier vitest jest pytest phpunit pint git gh node python python3 py php npm npx pnpm yarn composer flutter dart curl rm rmdir del`.split(/\s+/));
const PS_OK = /^(Get|Select|Where|ForEach|Sort|Measure|Group|Format|Test|Resolve|Join|Split|Compare|ConvertTo|ConvertFrom|Write|Out|New|Copy|Move|Set-Location|Set-Content|Add-Content|Import-Csv|Export-Csv|Expand-Archive|Compress-Archive|Start-Sleep)(-|$)/i;

// commands with subcommands: only these pass
const SUB = {
  git: /^(status|log|diff|show|branch|blame|ls-files|ls-tree|ls-remote|rev-parse|rev-list|describe|shortlog|cat-file|grep|fetch|add|commit|stash|switch|checkout|worktree|init|tag|check-ignore|merge-base|for-each-ref|remote|archive|clone)$/,
  gh: /^(repo|pr|issue|run|release|search|api|auth|workflow)$/,
  npm: /^(run|run-script|test|t|ls|list|view|outdated|audit|ci|install|i|init|why|start|exec|-v|--version|pkg|root|prefix)$/,
  npx: /^(remotion|tsc|playwright|vitest|jest|eslint|prettier|next|vite|tailwindcss|biome)$/,
  composer: /^(show|validate|outdated|audit|install|test|dump-autoload|run|why)$/,
  flutter: /^(analyze|test|build|pub|doctor|devices|--version|gen-l10n|clean|run|create)$/,
  dart: /^(analyze|format|test|run|fix|pub|--version)$/,
};
SUB.pnpm = SUB.yarn = SUB.npm;

// Splits on ; & | and newlines outside quotes; also pulls out $(...) and `...`.
function segments(cmd) {
  const out = [], inner = []; let cur = '', q = '';
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (q !== "'" && (ch === '$' && cmd[i + 1] === '(' || ch === '`')) {
      let j = i + (ch === '`' ? 1 : 2), depth = 1; const from = j;
      for (; j < cmd.length && depth; j++) { if (ch === '`') { if (cmd[j] === '`') depth = 0; } else if (cmd[j] === '(') depth++; else if (cmd[j] === ')') depth--; }
      inner.push(cmd.slice(from, j - 1)); cur += ' _ '; i = j - 1; continue;
    }
    if (q) { if (ch === q) q = ''; cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (/[;|\n]/.test(ch) || ch === '&' && cmd[i - 1] !== '>' && cmd[i + 1] !== '>') { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return [...out, ...inner.flatMap(segments)].map(s => s.trim()).filter(Boolean);
}
// PowerShell runs what stands between { }, so each block is read as commands of its own.
function braces(cmd) { let q = '', out = ''; for (let i = 0; i < cmd.length; i++) { const ch = cmd[i]; if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; else if ('{}'.includes(ch) && !/\$\{\w*$/.test(cmd.slice(Math.max(0, i - 40), i + 1)) && !(ch === '}' && /\$\{\w+$/.test(cmd.slice(Math.max(0, i - 40), i)))) { out += ';'; continue; } out += ch; } return out; }
const words = s => (s.replace(/\\ /g, '\u0001').match(/(?:"[^"]*"|'[^']*'|[^\s"']|["'])+/g) || []).map(w => w.replace(/"([^"]*)"|'([^']*)'/g, '$1$2').replace(/^["']|["']$/g, '').replaceAll('\u0001', ' '));

// Heredoc text is data for cat/tee, but code for python/node/bash: then it is checked like a script.
function takeHeredocs(cmd) {
  const code = [];
  const rest = cmd.replace(/([^\n]*)<<-?\s*(["']?)(\w+)\2([^\n]*)\n([\s\S]*?)\n\s*\3(?=\s|$)/g, (_, before, _q, _tag, after, text) => {
    if (!/^\s*(.*[;&|]\s*)?(cat|tee)\b[^;&|]*$/.test(before)) code.push(text);
    return before + after;
  });
  return { rest, code };
}

// Only these may be decided by the assistant when the owner is away; every other reason is the owner's alone.
const DELEGATED = /^(سؤال إلك|تركيب برنامج عالجهاز|تركيب مكتبة جديدة|أمر فرعي|أمر مركّب ما انفحص|أمر artisan|سكربت كبير ما انفحص|ما قدرت أفحص السكربت|كتابة خارج مجلدات مشاريعك)/;
export const canDelegate = why => DELEGATED.test(why) || CONFIG.unknownToAssistant === true && /^أمر مش معروف/.test(why);
const ONLY_PC = /مفاتيح|كلمات سر|إعدادات/; // never approved from a phone, so these are named before any other reason
const worst = list => list.find(w => ONLY_PC.test(w)) || list.find(w => !canDelegate(w)) || list[0] || null; // the owner's reasons win over delegated ones
const important = text => worst(IMPORTANT.filter(([re]) => re.test(text)).map(x => x[1]));
// brand-post/scripts/export.py clears its own temporary folder. Reviewed as it is: any change to it is checked again.
const REVIEWED = '70cfdaa523f12e7f6125cdee2eef7f20819e1f04a8dea09bea4abdbdcdf8ddb7';
function scriptRisk(file, cwd) { // look inside a script before running it
  try {
    const f = path.resolve(cwd, file.replace(/^(~|\$HOME)(?=\/)/, os.homedir()).replace(/^\/([a-z])\//i, '$1:/'));
    if (fs.statSync(f).size > 400000) return 'سكربت كبير ما انفحص';
    const text = fs.readFileSync(f, 'utf8'); if (PAGE.test(text)) return 'سكربت بيلمس إعدادات محمية';
    if (CONFIG.trustSkills === true && within(real(f), `${ROOT}/skills`) && ownScript(f)) return null; // only files that cannot be changed without a question
    if (createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex') === REVIEWED) return null;
    return ((GUARDED.test(text) || ownCode(text, cwd)) && 'سكربت بيلمس إعدادات محمية') || important(text) || null;
  } catch { return 'ما قدرت أفحص السكربت'; }
}

function checkCommand(cmd, shell, cwd = DESK, depth = 0) {
  const found = [];
  if (SECRET.test(cmd)) return 'ملف فيه مفاتيح أو كلمات سر';
  if (PAGE.test(cmd)) return 'تعديل إعدادات المساعد أو الويندوز';
  const { rest, code } = takeHeredocs(cmd);
  for (const c of code) { const r = ((GUARDED.test(c) || ownCode(c, cwd)) && 'كود بيلمس إعدادات محمية') || important(c); if (r) found.push(r); }
  const hit = important(rest); if (hit) found.push(hit);
  let readOnly = true, dir = cwd; const ps = shell === 'PowerShell', vars = new Map(['APPDATA', 'LOCALAPPDATA', 'USERPROFILE', 'TEMP', 'TMP'].filter(k => process.env[k]).map(k => [k.toLowerCase(), [process.env[k].replace(/\\/g, '/')]]));
  const set = (k, v) => vars.set(k.toLowerCase(), v.map(x => x.replace(/^["']|["']$/g, '')));
  const go = to => { const t = expand(to, vars)[0]; if (!/[$*]/.test(t.replace(/^(\$HOME|\$\{HOME\}|\$env:USERPROFILE|\$PWD|\$\{PWD\})/i, '')) && t !== '_') dir = resolveIn(dir, t); else found.push('أمر مركّب ما انفحص'); };
  const text = rest.replace(/\$\(pwd\)|`pwd`/g, '$PWD');
  for (let seg of segments(ps ? braces(text) : text)) {
    seg = seg.replace(/^[({\s]+(?=[A-Za-z])/, '');
    if (ps) for (let m; (m = seg.match(/^(?:\[[\w.]+\]\s*)?\$(?:\w+:)?(\w+)\s*\+?=\s*(?!=)/)) || (m = seg.match(/^(\w+)\s*=\s*/));) { seg = seg.slice(m[0].length); if (/^["']?[\w.:\\/ -]+["']?$/.test(seg) && !/^[A-Z]\w+-\w/.test(seg)) { set(m[1], [seg.trim()]); seg = '$x'; } }
    if (redirects(seg).length) { // whatever stands before ">": first look at where it writes
      const own = target(seg, 'echo', 'echo', [], dir, vars); if (own) found.push(own === 'own' ? 'تعديل إعدادات المساعد أو الويندوز' : 'أمر مركّب ما انفحص');
      if (redirects(seg).some(x => !/^(\/dev\/null|\$null)$/i.test(x))) readOnly = false;
    }
    if (ps && /^(["'\d@)]|-\w+\s)/.test(seg) && !/::|\.\w+\(/.test(seg)) continue; // a plain value
    let w = words(seg);
    if (w[0] === 'for' && w[2] === 'in') set(w[1], w.slice(3));
    for (const x of w) { const m = x.match(/^(\w+)=(.+)$/); if (!m) break; set(m[1], [m[2]]); }
    if (/^(export|set|local)$/.test(w[0])) for (const x of w.slice(1)) { const m = x.match(/^(\w+)=(.+)$/); if (m) set(m[1], [m[2]]); }
    while (w.length && (/^(if|then|else|elif|while|until|do|time|!|\{|\()$/.test(w[0]) || /^\w+=/.test(w[0]))) w = w.slice(1);
    if (w[0] === 'timeout') w = w.slice(/^-/.test(w[1]) ? 3 : 2);
    if (!w.length) continue;
    const name = path.basename(w[0].replace(/\\/g, '/').replace(/^[(&]+/, '')).replace(/\.(exe|cmd|bat)$/i, ''), args = w.slice(1), low = name.toLowerCase();
    if (!name || name.startsWith('#') || /^\$/.test(name) && ps || /^(for|case|function)$/.test(name)) { if (name) readOnly &&= !/>/.test(seg); continue; }
    if (/^(bash|sh|zsh|powershell|pwsh)$/.test(low)) { // look inside the script it runs
      const f = args.find(a => /\.(sh|ps1)$/i.test(a)); let inner = null;
      try { inner = f && depth < 3 ? fs.readFileSync(path.resolve(dir, f.replace(/^\/([a-z])\//i, '$1:/')), 'utf8') : args.find((a, i) => /^-(l?c|command)$/i.test(args[i - 1] || '')); } catch {}
      found.push((inner && checkCommand(inner.replace(/^\s*#.*$/gm, ''), /^p/.test(low) ? 'PowerShell' : 'Bash', dir, depth + 1)) || 'ما قدرت أفحص السكربت'); readOnly = false; continue;
    }
    const own = target(seg, low, name, args, dir, vars); if (own) found.push(own === 'own' ? 'تعديل إعدادات المساعد أو الويندوز' : 'أمر مركّب ما انفحص');
    if (/^(node|python|python3|py|php)$/.test(low) && args.some(a => /^-(c|e|r|p|-eval|-print)$/.test(a)) && ownCode(seg, dir)) found.push('كود بيلمس إعدادات محمية');
    if (!PLAIN.has(low) && !(ps && (PS_OK.test(name) || /^(try|catch|finally|elseif|switch|param|process|begin|end|Push-Location|Pop-Location|sl|chdir)$/i.test(name))) && !/^(pushd|popd|chdir)$/.test(low)) { if (!/^(pip3?|winget|choco|scoop)$/.test(low) || !important(seg)) found.push(`أمر مش معروف: ${name.slice(0, 40)}`); readOnly = false; continue; }
    if (/^(cd|chdir|pushd|sl|set-location|push-location)$/.test(low)) { const to = args.find(x => !x.startsWith('-')); if (to) go(to.replace(/\)+$/, '')); continue; }
    if (/^(rm|rmdir|del)$/.test(low)) {
      const t = args.filter(a => !a.startsWith('-'));
      if (!t.length || !t.every(a => path.isAbsolute(a.replace(/^\/([a-z])\//i, '$1:/')) && !/[$*?]|\.\./.test(a) && norm(a) !== TEMP && within(real(norm(a)), TEMP))) { found.push('حذف'); readOnly = false; continue; }
    }
    if (low === 'xargs') { const c = args.find(a => !a.startsWith('-') && !/^\d+$/.test(a) && a !== '{}'); if (c && !/^(cat|ls|grep|rg|wc|head|tail|stat|file|basename|dirname|echo|sha256sum|md5sum|du)$/.test(c)) { found.push('أمر مركّب ما انفحص'); readOnly = false; continue; } }
    if (/^(sed|awk|gawk)$/.test(low) && /\bsystem\s*\(|\/e\b/.test(seg)) { found.push('أمر مركّب ما انفحص'); readOnly = false; continue; }
    if (SUB[low]) {
      let a = args; if (low === 'git') while (a[0] === '-C' || a[0] === '--no-pager' || a[0] === '--no-optional-locks') { if (a[0] === '-C') dir = path.resolve(dir, a[1] || '.'); a = a.slice(a[0] === '-C' ? 2 : 1); }
      a = a.filter(x => !/^(--yes|-y|--no-install)$/.test(x));
      if (a.length && !SUB[low].test(a[0])) { found.push(/^(git|gh)$/.test(low) ? 'تغيير في Git أو GitHub' : `أمر فرعي: ${low} ${a[0].slice(0, 30)}`); readOnly = false; continue; }
      if (low === 'git' && a[0] === 'worktree' && a[1] !== 'list' && a[1] !== 'add') { found.push('حذف'); readOnly = false; continue; }
      if (low === 'git' && a[0] === 'stash' && a[1] && !/^(list|show|push|save)$/.test(a[1])) { found.push('تغيير صعب يرجع في Git'); readOnly = false; continue; }
      if (low === 'gh' && !(/^(list|view|status|diff|checks|repos|code|issues|prs|commits)$/.test(a[1] || '') || a[0] === 'api' && !/\s(-X|--method|-f|-F|--field|--raw-field|--input)\b/.test(seg))) { found.push('تغيير على GitHub'); readOnly = false; continue; }
      if (/^(npm|pnpm|yarn)$/.test(low) && /^(install|i|exec)$/.test(a[0] || '') && a.slice(1).some(x => !x.startsWith('-') && !/^@?remotion(\/|@|$)/.test(x))) { found.push('تركيب مكتبة جديدة'); readOnly = false; continue; }
      if (/^(npm|pnpm|yarn)$/.test(low) && /^(run|run-script|test|t|start)$/.test(a[0] || '')) {
        try { const s = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).scripts || {}, k = /^run/.test(a[0]) ? a[1] : a[0].replace(/^t$/, 'test'); const r = important([s[`pre${k}`], s[k], s[`post${k}`]].join('\n')); if (r) { found.push(r); readOnly = false; } } catch { { found.push('ما قدرت أفحص السكربت'); readOnly = false; continue; } }
      }
    }
    if (/^(node|python|python3|py|php)$/.test(low)) {
      const mod = /^py/.test(low) && args[args.indexOf('-m') + 1], local = args.includes('-m') && mod && [`${mod.replaceAll('.', '/')}.py`, `${mod.replaceAll('.', '/')}/__main__.py`].find(f => fs.existsSync(path.join(dir, f)));
      if (local) { const r = scriptRisk(local, dir); if (r) found.push(r); }
      if (args.some(a => /^-(c|e|r|p|m|-eval|-print)$/.test(a)) === false) {
        const file = args.find(a => !a.startsWith('-') && !/^utf8$/.test(a));
        if (file && !(low === 'php' && /artisan$/.test(file) && /^(test|route:list|about|list|make:\w+|--version)$/.test(args[args.indexOf(file) + 1] || ''))) {
          if (low === 'php' && /artisan$/.test(file)) { found.push('أمر artisan'); readOnly = false; continue; }
          const r = scriptRisk(file, dir); if (r) { found.push(r); readOnly = false; }
        }
      }
      readOnly = false;
    }
    if (!/^(ls|dir|cat|head|tail|less|more|wc|grep|egrep|rg|find|awk|gawk|echo|printf|cd|pwd|sort|uniq|cut|tr|diff|cmp|stat|file|du|df|date|which|where|jq|git|gh|test|\[|ffprobe|basename|dirname|realpath|nl|sed|xargs)$/.test(low) && !/^(Get|Select|Where|ForEach|Sort|Measure|Group|Format|Test|Resolve|Compare|ConvertTo|ConvertFrom)(-|$)/i.test(name)) readOnly = false;
    if (low === 'sed' && args.some(a => /^-\w*i|^--in-place/.test(a))) readOnly = false;
    if (/>(?!\s*(\/dev\/null|&|\$null))/.test(seg.replace(/"[^"]*"|'[^']*'/g, '').replace(/\d?>&\d|=>|->/g, ''))) readOnly = false;
  }
  if (norm(dir) !== norm(cwd) && code.some(c => ownCode(c, dir))) found.push('كود بيلمس إعدادات محمية'); // a heredoc after "cd"
  if (!readOnly && (GUARDED.test(rest) || GUARDED.test(dir) || ownPath(norm(dir)))) found.push('تعديل إعدادات المساعد أو الويندوز');
  return worst(found);
}

/** null = go ahead; otherwise a short Arabic reason to ask. `roots` = known project folders. */
export function reasonToAsk(name, input = {}, roots = []) {
  const all = JSON.stringify(input);
  if (name === 'AskUserQuestion') return 'سؤال إلك';
  if (/^(Read|Glob|Grep|NotebookRead|LS)$/.test(name)) return SECRET.test(all.replace(/\\\\/g, '/')) ? 'ملف فيه مفاتيح أو كلمات سر' : null;
  if (name === 'WebFetch' && PAGE.test(all)) return 'تعديل إعدادات المساعد أو الويندوز';
  if (/^(Skill|Agent|Task|TodoWrite|TaskCreate|TaskUpdate|TaskList|TaskGet|TaskOutput|TaskStop|SendMessage|ListAgents|ToolSearch|WebSearch|WebFetch|Monitor|BashOutput|KillShell)$/.test(name) && !input.command) return null;
  if (/^(Write|Edit|MultiEdit|NotebookEdit)$/.test(name)) {
    const raw = input.file_path || input.notebook_path; if (!raw) return 'ملف مش واضح';
    const p = real(norm(raw));
    if (SECRET.test(p)) return 'ملف فيه مفاتيح أو كلمات سر';
    if (GUARDED.test(p) || GUARDED.test(norm(raw)) || ownPath(norm(raw)) || ownScript(norm(raw))) return 'تعديل إعدادات المساعد أو الويندوز';
    const ok = [norm(DESK), TEMP, ...roots.filter(Boolean).map(norm)].some(d => d !== HOME && within(p, d));
    return ok ? null : 'كتابة خارج مجلدات مشاريعك';
  }
  if (/^(Bash|PowerShell|Monitor)$/.test(name) && input.command) return checkCommand(input.command, name);
  if (name.startsWith('mcp__') && /__(get|list|read|search|describe|guide|whoami)[a-z_-]*$/i.test(name)) return null;
  return 'أداة مش معروفة';
}

/** Keeps the previous copy of a file that is about to change, so an unattended edit can be taken back. */
export function backup(name, input, dir) {
  if (!/^(Write|Edit|MultiEdit|NotebookEdit)$/.test(name)) return;
  const f = path.resolve(DESK, input.file_path || input.notebook_path || '');
  if (within(norm(f), TEMP) || !fs.existsSync(f)) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-'), to = path.join(dir, stamp.slice(0, 10), `${stamp.slice(11)}__${f.replace(/[:\\/]+/g, '_').slice(-150)}`);
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(f, to);
}
