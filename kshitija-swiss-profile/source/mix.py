"""Score + print foley for the Swiss profile film → mix.wav. Run from the library root after events.mjs.
Motorik at 120 BPM in A minor (Am F C G, 2 bars each). The band builds one instrument per scene; the drums drop out while the
orange square is off the grid, then everything returns on its landing; a hard stop at 38.5 s, one vibraphone chord rings out."""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB); sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from core.audio import sampler as S
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add

rng = np.random.default_rng(7); S.seed(7)
ev = json.load(open(os.path.join(HERE, 'events.json')))['ev']
DUR = 40.0; N = int(DUR * SR) + SR
BEAT = .5; E8 = .25; E16 = .125
E = {e['type']: e for e in ev}
GLIDE = E['glide']; LAND = E['land']['t']; STOP = E['stop']['t']
OFF0, OFF1 = GLIDE['t'], LAND           # drums out while the square is off the grid

def off(t): return OFF0 - .01 <= t < OFF1 - .01

# ---------------------------------------------------------------- score
mus = np.zeros((N, 2))
CH = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]   # Am F C G (root midi, triad)
def chord(t): return CH[int(t // 4) % 4]
PAT = [0, 2, 1, 2, 0, 1, 2, 1]          # marimba ostinato over the triad, octave up on 2 and 6
t = 1.0
while t < STOP - 1e-6:
    root, tri = chord(t); k = int(round(t / E16)) % 8
    p = tri[PAT[k]] + 12 + (12 if k in (2, 6) else 0)
    v = .42 if off(t) else (.55 if k % 2 == 0 else .4)
    add(mus, S.note('marimba', p, .2, v), t, .5, pan=-.25)
    t += E16
for i in range(int(STOP / E8)):          # hats (eighths) from the first big word
    t = i * E8
    if t >= 3.5 and not off(t): add(mus, S.hit('hihat', None, .5 if i % 2 else .35), t, .22, pan=.3)
for i in range(int(STOP / BEAT)):        # kick from scene 2, backbeat from scene 3, bass eighths from scene 2
    t = i * BEAT
    if t >= 6.0 and not off(t): add(mus, S.hit('bass_drum', None, .9), t, .9)
    if t >= 12.0 and i % 2 == 1 and not off(t) and t < 32: add(mus, S.hit('claps', None, .6), t, .35, pan=-.1)
for i in range(int(STOP / E8)):
    t = i * E8
    if t >= 6.0 and not off(t):
        root, _ = chord(t); add(mus, S.note('electric_bass', root - 24 + (12 if i % 4 == 3 else 0), .2, .75), t, .7)
add(mus, S.note('electric_bass', chord(OFF0)[0] - 24, OFF1 - OFF0, .6, release=.2), OFF0, .55)   # one held bass note under the exception
for t0 in (0.0, 6.25, 12.25, 22.25, 32.25):                       # a vibraphone chord marks each scene
    _, tri = chord(t0)
    for p in tri: add(mus, S.note('vibraphone', p + 12, 1.6, .5), t0, .25, pan=.2)
# the exception sings: a sine glide that follows the square (rises, holds on the pause, lands a fifth up)
g0, g1 = GLIDE['t'], GLIDE['t1']; n = int((g1 - g0 + .3) * SR); tt = np.arange(n) / SR
pause = (27.75 - g0, 28.25 - g0)
fr = np.where(tt < pause[0], 440 + 220 * tt / pause[0], np.where(tt < pause[1], 660, 660 + 220 * (tt - pause[1]) / (g1 - g0 - pause[1])))
fr = np.minimum(fr, 880)
sine = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, tt / .05) * np.minimum(1, np.maximum(0, (g1 - g0 + .3 - tt)) / .1)
add(mus, sine * .5, g0, .16)
for p in [69, 76, 81]: add(mus, S.note('glockenspiel', p, .8, .6), LAND, .3)       # the landing
for p in [57, 60, 64, 69]: add(mus, S.note('vibraphone', p + 12, 1.4, .55), STOP, .35)   # end chord after the hard stop
mus[int(STOP * SR):] *= 0;
for p in [57, 64, 69, 72]: add(mus, S.note('vibraphone', p, 1.4, .55), STOP, .35)

# ---------------------------------------------------------------- foley: the materials of print
def type_clack(v=1.0, big=False):
    d = .12 if big else .07; tt = t_(d); p = .92 + rng.random() * .16
    x = hp(noise(d), 2500) * env_exp(d, .0012) * .9
    x += sum(a * np.sin(2 * np.pi * f * p * tt + rng.random() * 6) * env_exp(d, tau) for f, a, tau in [(3300, .45, .010), (5100, .25, .006), (1250, .35, .016)])
    x += np.sin(2 * np.pi * (140 if big else 420) * p * tt) * env_exp(d, .03 if big else .012) * (.9 if big else .35)
    return norm(x) * v
def rule_line(): d = .05; return norm(bp(noise(d), 3000, 9000) * np.sin(np.pi * t_(d) / d) ** 2)
def pen(d): d = max(.15, d); tt = t_(d); return norm(bp(noise(d), 2500, 8000) * (np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .05)) * (.7 + .3 * np.sin(2 * np.pi * 7 * tt)))
def thunk(): d = .12; tt = t_(d); return norm(np.sin(2 * np.pi * 95 * tt) * env_exp(d, .025) + bp(noise(d), 300, 1500) * env_exp(d, .006) * .6)
def slide(): d = .3; tt = t_(d); return norm(bp(noise(d), 700, 5000) * np.sin(np.pi * tt / d) ** 1.5)
def block(): d = .05; tt = t_(d); return norm(hp(noise(d), 1500) * env_exp(d, .002) + np.sin(2 * np.pi * 1900 * tt) * env_exp(d, .007) * .6 + np.sin(2 * np.pi * 620 * tt) * env_exp(d, .01) * .4)
def thump(): d = .45; tt = t_(d); return norm(np.sin(2 * np.pi * 58 * tt * (1 - .25 * tt)) * env_exp(d, .09) + lp(noise(d), 250) * env_exp(d, .02) * .4)
def knife():
    d = .2; tt = t_(d); x = bp(noise(d), 2000, 7000) * (tt / d) ** 1.5
    sn = t_(.08); x[-len(sn):] += (np.sin(2 * np.pi * 4200 * sn) * env_exp(.08, .012))[:len(sn)]
    return norm(x)
PENTA = [69, 72, 74, 76, 79, 81, 84, 86]
fol = np.zeros((N, 2))
for e in ev:
    ty, t = e['type'], e['t']
    if ty == 'clack': add(fol, type_clack(), t, .14, pan=float(rng.uniform(-.3, .3)))
    elif ty == 'clackbig': add(fol, type_clack(big=True), t, .26)
    elif ty == 'rule': add(fol, rule_line(), t, .06)
    elif ty == 'pen': add(fol, pen(e['dur']), t, .05)
    elif ty == 'thunk': add(fol, thunk(), t, .28)
    elif ty == 'slide': add(fol, slide(), t, .10)
    elif ty == 'block': add(fol, block(), t, .2)
    elif ty == 'knife': x = knife(); add(fol, x, t + .25 - len(x) / SR, .2)
    elif ty == 'snap': add(fol, block(), t, .1); add(mus, S.note('xylophone', PENTA[e['n'] % 8], .15, .45), t, .22, pan=.15)   # each plan cell is a note
    elif ty == 'land': add(fol, thump(), t, .4)

mix = mus * .85 + fol
mix = mix[:int(DUR * SR)]
for c in range(2): mix[:, c] = sfx.limit(mix[:, c], .95)
assert np.isfinite(mix).all()
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
print('peak %.2f dBFS' % (20 * np.log10(np.abs(mix).max())))
