"""تعليق صوتي بالذكاء (Gemini TTS). المفتاح من متغير البيئة GEMINI_API_KEY فقط، ولا ينكتب بأي ملف.
python tools/tts.py script.txt [--voice Puck] [--takes 2] [--style "..."]
script.txt: كل فقرة (بينها سطر فاضي) بتطلع ملف لحالها. النتيجة: voice/p1_a.wav ..."""
import argparse, base64, concurrent.futures as F, json, os, re, sys, urllib.error, urllib.request, wave
ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('--voice', default='Puck'); ap.add_argument('--takes', type=int, default=2); ap.add_argument('--model', default='gemini-2.5-flash-preview-tts')
ap.add_argument('--style', default='أنت شاب فلسطيني بتحكي لصاحبك عن إشي حلو، صوتك واثق وقريب وفيه طاقة وابتسامة، إيقاع سريع وواضح، مع وقفة قصيرة بين كل جملة والثانية. بلهجة فلسطينية بيضاء طبيعية، بلا إعراب في أواخر الكلمات.')
a = ap.parse_args(); key = os.environ.get('GEMINI_API_KEY') or sys.exit('Set GEMINI_API_KEY first (see references/workflow.md)')
parts = [p.strip() for p in re.split(r'\n\s*\n', open(a.script, encoding='utf8').read()) if p.strip()]; os.makedirs('voice', exist_ok=True)
def go(j):
    i, k = j; name = f'voice/p{i+1}_{"abcdef"[k]}.wav'; text = a.style + ' انطق النص فقط ولا تقرأ هذه التعليمات.\n\n' + parts[i]
    body = json.dumps({'contents': [{'parts': [{'text': text}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'temperature': .8, 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': a.voice}}}}}).encode()
    r = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{a.model}:generateContent', body, {'Content-Type': 'application/json', 'x-goog-api-key': key})
    try:
        pcm = base64.b64decode(json.load(urllib.request.urlopen(r, timeout=120))['candidates'][0]['content']['parts'][0]['inlineData']['data'])
        w = wave.open(name, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm); w.close(); return f'{name}  {len(pcm)/48000:.2f}s'
    except urllib.error.HTTPError as e: return f'{name}  FAILED {e.code} ' + e.read().decode(errors='ignore')[:200].replace(key, '<key>')
    except Exception as e: return f'{name}  FAILED {type(e).__name__}'
with F.ThreadPoolExecutor(3) as x:
    for r in x.map(go, [(i, k) for i in range(len(parts)) for k in range(a.takes)]): print(r)
