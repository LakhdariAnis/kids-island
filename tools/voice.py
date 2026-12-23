# /// script
# dependencies = ["edge-tts"]
# ///
"""Makes game/sound/<key>.mp3 from the LINES (Arabic) and the keys of ARABIC (English) in game/index.html.

uv run tools/voice.py              every file
uv run tools/voice.py good cat     only these keys
uv run tools/voice.py --ismael good   the Arabic line with the man's voice
The text goes to Microsoft once. The game plays the stored files only.
"""
import asyncio, re, subprocess, sys, tempfile
from pathlib import Path
import edge_tts

GAME = Path(__file__).parent.parent / 'game'
LOUD = -16  # LUFS, the same for every file

def texts():
    page = (GAME / 'index.html').read_text(encoding='utf-8')
    block = lambda name: re.search(rf'const {name} = \{{(.*?)\}};', page, re.S)[1]
    lines = dict(re.findall(r"(\w+):'([^']*)'", block('LINES')))
    english = [a or b for a, b in re.findall(r"(?:'([^']+)'|(\w+)):'", block('ARABIC'))]
    assert lines and english and not lines.keys() & set(english)
    return {**{k: ('ar', t) for k, t in lines.items()}, **{t.lower().replace(' ', '-'): ('en', t) for t in english}}

def ffmpeg(*args):
    return subprocess.run(['ffmpeg', '-y', '-hide_banner', *args], check=True, capture_output=True, text=True).stderr

def finish(raw, out):
    # No silence before or after the voice. Then one gain for the whole file, so the voice is not squeezed.
    # peak, not the default rms: rms also cuts the soft last sound of "black" and "book".
    cut = 'silenceremove=start_periods=1:start_threshold=-50dB:detection=peak:start_silence=0.02'
    cut = f'{cut},areverse,{cut.replace("0.02", "0.08")},areverse'
    # apad: a word shorter than 0.4 s cannot be measured without it
    heard = ffmpeg('-i', raw, '-af', f'{cut},apad=pad_dur=1,ebur128', '-f', 'null', '-')
    gain = LOUD - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', heard)[-1])
    ffmpeg('-i', raw, '-af', f'{cut},volume={gain}dB,alimiter=limit=0.89:level=0', '-ar', '24000', '-ac', '1', '-b:a', '48k', str(out))

async def main(args):
    arabic = 'ar-DZ-IsmaelNeural' if '--ismael' in args else 'ar-DZ-AminaNeural'
    every = texts()
    keys = [a for a in args if a != '--ismael'] or list(every)
    if wrong := [k for k in keys if k not in every]: sys.exit(f'Not in game/index.html: {wrong}')
    four = asyncio.Semaphore(4)
    async def make(k):
        lang, text = every[k]
        async with four:
            with tempfile.NamedTemporaryFile(suffix='.mp3') as raw:
                await edge_tts.Communicate(text, arabic if lang == 'ar' else 'en-US-AnaNeural').save(raw.name)
                await asyncio.to_thread(finish, raw.name, GAME / 'sound' / f'{k}.mp3')
        print(k, text)
    await asyncio.gather(*map(make, keys))

asyncio.run(main(sys.argv[1:]))
