// مثال شغّال 15 ثانية بدون أي ملفات خارجية. استبدل المشاهد بمشاهد مشروعك.
// القاعدة: كل مشهد دالة لحالها، وأوقاته = أوقات الكلام بالصوت (من hear.py).
import React from 'react';
import {AbsoluteFill, Audio, getStaticFiles} from 'remotion';
import {A, P, B, INK, NAVY, GOLD, BLUE, Beam, Check, Code, Confetti, Dust, Halo, In3, Lens, Line, Phone, Scene, Step, Tap, TopFade, Two, Typing, abs, back, ip, s, useT} from './kit';
export const LEN = 15;

// واجهة تجريبية مرسومة بالكود. بالشغل الحقيقي حط تسجيل الشاشة: <Vid f="clip.mp4" at={...} />
const Ui: React.FC = () => <AbsoluteFill style={{background: '#f2f5fc', direction: 'rtl', fontFamily: P}}><div style={{height: 210, background: BLUE, color: '#fff', fontWeight: 600, fontSize: 54, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>طلباتي</div>{['قهوة سادة', 'شاي بالنعنع', 'كعكة تمر', 'عصير برتقال'].map((n, i) => <div key={n} style={{margin: '30px 36px 0', padding: '30px 34px', background: '#fff', borderRadius: 34, display: 'flex', alignItems: 'center', gap: 26, fontSize: 42, fontWeight: 600, color: NAVY, boxShadow: '0 10px 26px #0b1a4418'}}><div style={{width: 92, height: 92, borderRadius: 28, background: ['#ffcf70', '#7fe0ae', '#ff9db5', '#8fb4ff'][i]}} />{n}</div>)}<div style={{...abs, left: 36, right: 36, bottom: 330, height: 130, borderRadius: 40, background: B, color: '#fff', fontSize: 50, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>اطلب الآن</div></AbsoluteFill>;
const Note: React.FC<{t: string; c: string}> = ({t, c}) => <div style={{background: '#fff', borderRadius: 40, padding: '30px 50px 40px', borderRight: `18px solid ${c}`, fontFamily: A, fontWeight: 800, fontSize: 64, color: INK, direction: 'rtl', whiteSpace: 'nowrap', boxShadow: '0 40px 80px #000a'}}>{t}</div>;

// 1: الخطّاف. أول كلمة ظاهرة من الكادر صفر
const S1: React.FC = () => <Scene a={0} b={3} c1="#3a0d18" c2={INK} tr="cut" out="zoom"><Beam c="#ff4d5a" o={0.6} />
  <div style={{...abs, inset: 0, perspective: 1300, perspectiveOrigin: '50% 60%'}}><div style={{...abs, inset: 0, transformStyle: 'preserve-3d'}}>
    <In3 at={-0.5} end={2.5} x={300} y={1560} z={-380} ry={20} rz={-7}><Note t="الطلب غلط!" c="#ff3b4b" /></In3>
    <In3 at={-0.3} end={2.5} x={760} y={920} z={-260} ry={-20} rz={6}><Note t="وين طلبي؟" c="#ffb020" /></In3>
    <In3 at={-0.4} end={2.5} x={540} y={1250} z={-110} rz={-2}><Note t="صارلي ساعة بستنى" c="#5d8bff" /></In3></div></div>
  <Two at={-0.4} b={-0.3} end={3.2} y={300} a="لسا بتطلب" w="بالتلفون؟" g="linear-gradient(180deg,#ffb3b8,#ff3b4b)" size={270} /><Dust o={0.35} /></Scene>;
// 2: الشاشة + الكبسة
const S2: React.FC = () => {const t = useT(); return <Scene a={2.95} b={7.1} c1="#4c80ff" c2="#071a6b" tr="circle" y={1200} out="zoom"><Beam c="#fff" o={0.55} /><Dust n={20} />
  <Phone w={720} y={1400} k={ip(t, 3, 3.6, 0.2, 1)} from={500} ry={ip(t, 3, 7, -26, 8)} rx={4} z={0.96 + (t - 3) * 0.02} glow="#9db9ff88"><Ui /><Tap at={6.1} x={0.3} y={0.732} box={[0.92, 0.1]} /></Phone>
  <TopFade c="#2a55d8" /><Step n={1} at={3.15} t="الطلب" /><Two at={3.2} b={3.55} end={5.2} y={225} a="كل طلباتك" w="بمكان واحد" size={220} /><Two at={5.25} b={5.6} y={225} a="وبكبسة" w="وحدة" size={250} g={GOLD} /></Scene>;};
// 3: النتيجة
const S3: React.FC = () => <Scene a={7} b={10} c1="#22b573" c2="#04301d" tr="zoom" out="zoom"><Beam c="#fff" o={0.45} /><Check at={7.3} /><Confetti at={7.6} y={1130} /><Two at={7.15} b={7.5} y={260} a="طلبك" w="وصل!" size={300} /></Scene>;
// 4: الدعوة. طلب واحد واضح
const S4: React.FC = () => {const t = useT(); return <Scene a={9.95} b={99} c1="#5a8bff" c2="#0a2a9c" tr="whip"><Beam c="#fff" o={0.6} /><Dust n={26} /><Halo y={1250} k={ip(t, 10.1, 10.8, 0.4, 1, back)} /><Line at={10.1} y={270} size={150}>اكتبلي بالتعليقات</Line><Typing text="جرّبه" at={10.9} y={420} /><Line at={12} y={760} size={118} g="linear-gradient(180deg,#fff,#cfe0ff)">وببعتلك الرابط</Line><Code text="2027" y={1130} at={i => 12.3 + i * 0.18} /></Scene>;};

const hasMix = () => getStaticFiles().some(f => f.name === 'mix.wav');
export const Reel: React.FC = () => <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>{hasMix() && <Audio src={s('mix.wav')} />}<S1 /><S2 /><S3 /><S4 /><Lens hits={[2.95, 7, 9.95]} /></AbsoluteFill>;
