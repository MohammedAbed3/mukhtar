// Choices of the video toolbar. Used by the page (menus) and by the server (checks them and explains them to the agent).
export const GROUPS = [
  { key: 'sizes', label: 'المقاس', multi: true, def: ['reels'], items: [
    ['tiktok', 'تيك توك', 'طولي 9:16', 'TikTok, 1080x1920'], ['reels', 'إنستغرام ريلز وستوري', 'طولي 9:16', 'Instagram Reels and Stories, 1080x1920'],
    ['shorts', 'يوتيوب شورتس', 'طولي 9:16', 'YouTube Shorts, 1080x1920'], ['youtube', 'يوتيوب عادي', 'عرضي 16:9', 'YouTube, 1920x1080'],
    ['post', 'منشور إنستغرام وفيسبوك', '4:5', 'feed post, 1080x1350'], ['square', 'مربّع', '1:1', 'square, 1080x1080']] },
  { key: 'langs', label: 'اللغة', multi: true, def: ['ps'], items: [
    ['ps', 'عربي فلسطيني', 'لهجة', 'Palestinian Arabic dialect (file code: ps)'], ['ar', 'عربي فصحى', 'رسمي', 'Modern Standard Arabic (file code: ar)'], ['eg', 'عربي مصري', 'لهجة', 'Egyptian Arabic dialect (file code: eg)'],
    ['en', 'إنجليزي', 'English', 'English (file code: en)'], ['tr', 'تركي', 'Türkçe', 'Turkish (file code: tr)'], ['fr', 'فرنسي', 'Français', 'French (file code: fr)']] },
  { key: 'length', label: 'المدة', def: 'auto', items: [
    ['auto', 'الموظف بختار', 'حسب الفكرة', 'choose what suits the idea and platform'], ['15', '15 ثانية', 'إعلان سريع', 'about 15 seconds'], ['30', '30 ثانية', 'إعلان كامل', 'about 30 seconds'],
    ['60', 'دقيقة', 'شرح قصير', 'about 60 seconds'], ['120', 'دقيقتين', 'شرح مفصّل', 'about 2 minutes']] },
  { key: 'voice', label: 'الصوت', def: 'none', items: [
    ['none', 'بدون تعليق', 'كلام عالشاشة ومؤثرات', ''], ['auto', 'الموظف بختار الصوت', 'بيستعمل مفتاح Gemini', ''], ['man', 'صوت رجل', 'بيستعمل مفتاح Gemini', ''], ['woman', 'صوت امرأة', 'بيستعمل مفتاح Gemini', '']] },
  { key: 'style', label: 'الأسلوب', more: true, def: 'auto', items: [
    ['auto', 'حسب المشروع', 'من ملف الهوية', 'choose from the identity file and the product'], ['cursor', 'ماوس وكاميرا بتلحقه', 'للمواقع واللوحات', 'moving cursor with a following camera (cursor-camera)'],
    ['phone', 'موبايل ثلاثي الأبعاد', 'للتطبيقات', '3D phone with taps'], ['words', 'كلمات كبيرة متحركة', 'للأفكار والقصص', 'kinetic words'], ['mix', 'خليط', 'ماوس وموبايل وكلمات', 'a mix of cursor, phone and big words']] },
  { key: 'music', label: 'الموسيقى', def: 'none', items: [
    ['none', 'بدون موسيقى', 'مؤثرات بس', 'no background music at all'], ['soft', 'خفيفة بالخلفية', 'واطية وهادية', 'quiet background music, well under the effects (gain about -12), calm and clean, no busy drums'],
    ['strong', 'موسيقى إعلان قوية', 'القطع على الإيقاع', 'music leads: cut on its beats, fewer effects'], ['auto', 'الموظف بختار', 'حسب الفيديو', 'decide whether music helps; when unsure, none']] },
  { key: 'sound', label: 'المؤثرات', more: true, def: 'auto', items: [
    ['auto', 'مؤثرات إعلانية', 'ووش، بوب، ضربة، رنّة', 'advertising effects from SFX Kit, on the moves that matter'], ['few', 'قليلة وناعمة', 'بس اللحظات المهمة', 'very few soft advertising effects, 3 to 5 in a short ad'],
    ['bold', 'قوية وسينمائية', 'ضربات وتصاعد', 'bold advertising effects: risers, cinematic hits, booms'], ['off', 'بدون مؤثرات', '', 'no sound effects']] },
  { key: 'stage', label: 'شو بدك تستلم؟', more: true, def: 'full', items: [
    ['full', 'الفيديو جاهز', 'كل النسخ', 'finished videos in every requested version'], ['stills', 'النص وصور المشاهد', 'بتوافق، بعدين بنكمّل', 'script and still frames only, then stop for approval; do not render the video or generate a voice'],
    ['ideas', '3 أفكار تختار منها', 'أسرع إشي', 'three clearly different ideas, each with a hook, a short scene list and one still frame, then stop for a choice']] },
  { key: 'subs', label: 'الترجمة والنص', more: true, def: 'big', items: [
    ['big', 'كلمات عالشاشة', 'جزء من التصميم', 'key words as part of the design'], ['subs', 'ترجمة كاملة', 'ومعها ملف SRT', 'full subtitles of everything spoken or told, plus an .srt per language'], ['clean', 'أقل كلام ممكن', 'الصورة بتحكي', 'as little text as possible']] },
];
const has = (g, v) => g.items.some(i => i[0] === v);
/** Keeps only known values. `projects` = allowed project names. */
export function clean(v, projects) {
  const out = { project: projects.includes(v?.project) ? v.project : '' };
  for (const g of GROUPS) {
    if (g.multi) { const l = g.items.map(i => i[0]).filter(x => Array.isArray(v?.[g.key]) && v[g.key].includes(x)); out[g.key] = l.length ? l : [...g.def]; }
    else out[g.key] = has(g, v?.[g.key]) ? v[g.key] : g.def;
  }
  out.song = out.music !== 'none' && typeof v?.song === 'string' && /^[\w .()-]{1,120}$/.test(v.song) ? v.song : ''; // one track he picked himself
  return out;
}
const pick = (g, v, n) => g.items.filter(i => [v].flat().includes(i[0])).map(i => i[n]);
/** Arabic text for a button or the line shown in the chat. */
export const say = (g, v) => pick(g, v, 1).join(' + ');
export const line = (v, t = x => x) => `${t('الفيديو')}: ` + [v.project, ...GROUPS.filter(g => !g.more || v[g.key] !== g.def).map(g => g.key === 'length' && v.length === 'auto' ? '' : pick(g, v[g.key], 1).map(t).join(' + ')), v.song && v.music !== 'none' && `♪ ${v.song}`].filter(Boolean).join(' · ');

/** What the video maker is told. */
export function brief(v) {
  const by = k => GROUPS.find(g => g.key === k), en = k => pick(by(k), v[k], 3).join('; ');
  const shapes = new Set(v.sizes.map(s => ({ tiktok: '9x16', reels: '9x16', shorts: '9x16', youtube: '16x9', post: '4x5', square: '1x1' })[s]));
  const spoken = v.stage === 'full';
  return [
    'The owner set these in the video toolbar. They hold for this chat until they change; what the owner writes in the message wins over them.',
    `Platforms: ${en('sizes')}. Shapes to render: ${[...shapes].join(', ')}; platforms with the same shape share one file that is safe on all of them.`,
    `Languages: ${en('langs')}. Every language gets its own version in every shape: ${shapes.size * v.langs.length} version(s) in all.`,
    `Length: ${en('length')}. Style: ${en('style')}. Music: ${en('music')}. Effects: ${en('sound')}; read the skill "sound-design", never the old generated mix. On-screen text: ${en('subs')}.`,
    v.voice === 'none' ? 'Voice: none. Do not generate any voice; use words on the screen and the sound below.'
      : `Voice: ${{ auto: 'cast it yourself', man: 'a man', woman: 'a woman' }[v.voice]}, one per language. ${spoken ? 'By choosing a voice the owner approved using the Gemini key for this video: at most 2 takes per paragraph, and report how many calls you made.' : 'Name the voice you would use, but do not generate it at this stage.'}`,
    `Deliver: ${en('stage')}.`,
    shapes.size * v.langs.length > 1 ? 'More than one version: read the skill `multi-version` before the script.' : 'One version: still use the format zones from the skill `multi-version`, so other versions can be added later.',
    v.song ? `Music track picked by the owner: id "${v.song}" in library/sounds/index.json. Use exactly this one.` : '',
    v.project ? '' : 'No project was picked. Take it from the message; if it is for no project, make a look for this video only.',
  ].filter(Boolean).join('\n');
}
