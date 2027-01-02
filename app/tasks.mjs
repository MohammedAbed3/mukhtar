// Tasks with dates, kept in TASKS.md so the owner and the agents read the same list.
import fs from 'node:fs';
const HEAD = '# المهام\n\n| الموعد | المشروع | المهمة | الحالة |\n|---|---|---|---|\n', DONE = /^(تم|done|خلص)/i;
const clean = (s, n = 300) => String(s ?? '').replace(/[|\r\n]+/g, ' ').trim().slice(0, n);
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
export const today = (d = new Date()) => d.toLocaleDateString('sv');
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s + 'T00:00Z').toISOString().startsWith(s);
const load = file => { let t = ''; try { t = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch {} return (t.includes('|') ? t : HEAD).split('\n'); };
const isRow = (l, i, all) => /^\|/.test(l) && !/^\|[\s:|-]+\|?\s*$/.test(l) && !/^\|[\s:|-]+\|?\s*$/.test(all[i + 1] || '');

export function tasks(file) {
  return load(file).flatMap((l, i, all) => { if (!isRow(l, i, all)) return []; const [date, project = '', task = '', state = ''] = cells(l); return task ? [{ date: isDate(date) ? date : '', project: project === '-' ? '' : project, task, done: DONE.test(state), state }] : []; });
}
const same = (c, t) => (isDate(c[0]) ? c[0] : '') === (t.date || '') && (c[1] === '-' ? '' : c[1]) === (t.project || '') && c[2] === t.task;
export function change(file, { op, date, project, task, was, state }) {
  const lines = load(file), row = t => `| ${isDate(t.date) ? t.date : '-'} | ${clean(t.project, 80) || '-'} | ${clean(t.task)} | ${clean(t.state, 40) || 'مفتوحة'} |`;
  if (op === 'add' || op === 'edit') { if (!clean(task)) throw new Error('اكتب المهمة أول'); if (date && !isDate(date)) throw new Error('التاريخ مش صحيح'); }
  const find = t => { const i = lines.findIndex((l, i) => isRow(l, i, lines) && same(cells(l), t)); if (i < 0) throw new Error('المهمة تغيّرت أو انحذفت. حدّث الصفحة.'); return i; };
  if (op === 'add') {
    if (!DONE.test(state || '') && tasks(file).some(t => !t.done && t.date === (date || '') && t.project === clean(project, 80) && t.task === clean(task))) throw new Error('هاي المهمة موجودة أصلاً');
    lines.splice(lines.findLastIndex(l => l.startsWith('|')) + 1, 0, row({ date, project, task, state: DONE.test(state || '') ? state : '' }));
  } else if (op === 'edit') { const i = find(was || {}); lines[i] = row({ date, project, task, state: cells(lines[i])[3] }); }
  else if (op === 'done') { const i = find({ date, project, task }); lines[i] = row({ date, project, task, state: `تم ${today()}` }); }
  else if (op === 'open') { const i = find({ date, project, task }); lines[i] = row({ date, project, task }); }
  else if (op === 'remove') lines.splice(find({ date, project, task }), 1);
  else throw new Error('bad op');
  fs.writeFileSync(file, lines.join('\n')); return tasks(file);
}
/** Days from today to a date; negative = late. */
export const daysTo = date => Math.round((Date.parse(date + 'T00:00Z') - Date.parse(today() + 'T00:00Z')) / 864e5);
