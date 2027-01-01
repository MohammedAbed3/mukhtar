import assert from 'node:assert'; import { gatesFor, missing, steps, delivered } from './route.mjs'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const f = (file, at) => ({ file, at }), r = (type, at) => ({ type, at }), g = gatesFor('social-video', 'full');
assert.deepEqual(missing(g, [], []), []); // nothing delivered: no checks
assert.deepEqual(missing(g, [f('a/script.md', 10)], []), g);
assert.deepEqual(missing(g, [f('a/script.md', 10), f('a/v.mp4', 50)], [r('legal', 20), r('reviewer', 20)]), ['reviewer', 'oversight']); // reviewer must see the video
assert.deepEqual(missing(g, [f('a/script.md', 10), f('a/v.mp4', 50), f('a/v2.mp4', 90)], [r('legal', 20), r('reviewer', 60), r('oversight', 70)]), ['oversight']); // after the fixes
assert.deepEqual(missing(g, [f('a/v.mp4', 50)], [r('legal', 55), r('reviewer', 55), r('oversight', 70)]), []);
assert.deepEqual(gatesFor('social-video', 'quick'), ['reviewer']); assert.deepEqual(gatesFor('social-video', 'none'), []); assert.deepEqual(gatesFor('hr', 'full'), []);
assert.deepEqual(steps(['legal', 'reviewer'], [f('a.mp4', 5)], [r('legal', 6)], ['reviewer']).map(s => s.state), ['done', 'on']);
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rt')), w = (...p) => { const x = path.join(d, ...p); fs.mkdirSync(path.dirname(x), { recursive: true }); fs.writeFileSync(x, '1'); };
w('p', 'social-video', 'v', 'out', 'ar.mp4'); w('p', 'social-video', 'v', 'node_modules', 'x', 'a.md'); w('p', 'social-video', 'v', 'REVIEW.md'); w('p', 'social-video', 'v', 'public', 'a.png'); w('p', 'marketing', 'x.md'); w('_samples', 'social-video', 'z.mp4');
assert.deepEqual(delivered(d, 'social-video', 0).map(x => path.basename(x.file)), ['ar.mp4']); assert.equal(delivered(d, 'social-video', Date.now() + 9e3).length, 0); fs.rmSync(d, { recursive: true }); console.log('route ok');
