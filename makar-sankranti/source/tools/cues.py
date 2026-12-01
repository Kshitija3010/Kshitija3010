"""cues.py · voice slots (bars on the 84 BPM grid) → voice/cues.json and out/kv-sankranti.srt"""
import json, os, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = 60 / 84; BAR = 4 * B
SLOT = {'L1': .5, 'L2': 2.25, 'L3': 4.0, 'L4': 6.25, 'L5': 8.5, 'L6': 10.5, 'L7': 12.75, 'L8': 16.5, 'L9': 19.75, 'L10': 21.0,
        'L11': 23.9, 'L12': 25.25, 'L13': 28.0, 'L14': 32.0, 'L15': 33.9, 'L16': 36.5, 'L17': 39.5, 'L18': 41.75}
lines = json.load(open(os.path.join(D, 'voice', 'lines.json'), encoding='utf-8'))
dur = json.load(open(os.path.join(D, 'voice', 'dur.json')))
cues = [{'id': L['id'], 'vo': round(SLOT[L['id']] * BAR, 3), 'dur': dur[L['id']], 'text': L['sub']} for L in lines]
for i, c in enumerate(cues):
    c['t0'] = c['vo']; c['t1'] = round(c['vo'] + max(1.8, c['dur'] + .6), 3)
    if i + 1 < len(cues):
        nx = cues[i + 1]['vo']
        if c['vo'] + c['dur'] > nx - .15: sys.exit(f'{c["id"]} runs into the next line ({c["vo"] + c["dur"]:.2f} > {nx:.2f})')
        c['t1'] = min(c['t1'], round(nx - .05, 3))
json.dump(cues, open(os.path.join(D, 'voice', 'cues.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ts = lambda x: f"00:{int(x // 60):02d}:{int(x % 60):02d},{int(round((x % 1) * 1000)) % 1000:03d}"
with open(os.path.join(D, 'out', 'kv-sankranti.srt'), 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1): f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('cues ok', len(cues), 'last ends', round(cues[-1]['vo'] + cues[-1]['dur'], 2), 's')
