// First run: node setup.mjs            asks a few questions
//            node setup.mjs --yes --owner "Sara" --language "Arabic (Levantine)"     no questions
// Writes only inside this folder, and never over a file that is already there.
import fs from 'node:fs'; import path from 'node:path'; import readline from 'node:readline/promises';
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DESK = path.dirname(fileURLToPath(import.meta.url)), at = f => path.join(DESK, f), argv = process.argv.slice(2);
const flag = n => { const i = argv.indexOf('--' + n); return i < 0 ? '' : argv[i + 1] || ''; }, yes = argv.includes('--yes');
if (+process.versions.node.split('.')[0] < 20) { console.error('Node 20 or newer is needed. You have ' + process.version); process.exit(1); }
const clean = s => String(s).replace(/[|\r\n`<>]/g, ' ').trim();
const rl = yes ? null : readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = async (q, d) => yes ? d : (await rl.question(`${q}${d ? ` [${d}]` : ''}: `)).trim() || d;
const put = (f, text) => { if (fs.existsSync(at(f))) return console.log(`kept     ${f}`); fs.writeFileSync(at(f), text); console.log(`created  ${f}`); };

const owner = clean(await ask('Your name, as the assistant should call you / اسمك', flag('owner'))).slice(0, 80);
const language = clean(await ask('Language the team answers in / لغة الرد', flag('language') || 'Arabic (Levantine)')).slice(0, 80);
const ui = /^e/i.test(await ask('Page language: ar or en / لغة الصفحة', flag('ui') || (/^eng/i.test(language) ? 'en' : 'ar'))) ? 'en' : 'ar';
const projects = [];
if (rl) {
  console.log('\nYour projects, one by one. Empty name = done. You can edit PROJECTS.md later. / مشاريعك، واتركه فاضي لما تخلص');
  for (;;) {
    const name = clean(await ask('Project name / اسم المشروع', '')); if (!name) break;
    const dir = clean(await ask('  Full folder path / مسار المجلد', '')); if (dir && !fs.existsSync(dir)) console.log('  (this folder was not found, saved anyway)');
    projects.push({ name, dir, note: clean(await ask('  One line about it / سطر عنه', '')) || '-' });
  }
  rl.close();
}
const today = new Date().toLocaleDateString('sv');
put('desk.config.json', JSON.stringify({ owner, language, ui, port: 4747 }, null, 2) + '\n');
put('PROJECTS.md', `# سجل المشاريع\n\n## نشطة\n| المشروع | المكان | آخر شغل | الوضع |\n|---|---|---|---|\n${projects.map(p => `| ${p.name} | ${p.dir ? '`' + p.dir + '`' : '-'} | ${today} | ${p.note} |\n`).join('')}`);
put('DECISIONS.md', '# القرارات\n\n| التاريخ | المشروع | القرار | السبب |\n|---|---|---|---|\n');
put('TASKS.md', '# المهام\n\n| الموعد | المشروع | المهمة | الحالة |\n|---|---|---|---|\n');
fs.mkdirSync(at('work'), { recursive: true });
if (!argv.includes('--no-install')) {
  console.log('\nInstalling the page libraries (a few minutes the first time)...');
  const r = spawnSync('npm ci --no-fund --no-audit', { cwd: at('app'), stdio: 'inherit', shell: true });
  if (r.status) { console.error('npm did not finish. Run it again inside app/: npm ci'); process.exit(1); }
}
console.log(`\nReady.\n  npm start          then open http://localhost:4747\n  npm run skills     optional: download the extra team skills from their own repositories\n`);
