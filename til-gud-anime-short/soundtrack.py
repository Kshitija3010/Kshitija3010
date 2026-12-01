"""soundtrack.py · 28 s bed for the til-gud anime Short: soft piano + kalimba at 70 bpm, morning birds, and foley
timed to the shot list (curtain, seeds, knife, sesame crackle, bubbling jaggery, bangles, quiet beat, chime, wind).
Run from a Lemo-Opuscar clone root: .venv/bin/python <this file> <out.wav>"""
import os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit
import sampler as S
DUR = 28.0; N = int(DUR * SR); mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); rng = np.random.default_rng(14)
B = 60 / 70; S.seed(14)
CH = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]       # D, Bm, G, A (soft major)
for bar in range(8):
    t0 = bar * 4 * B; ch = CH[bar % 4]
    if 20.0 <= t0 < 20.5: continue
    for j, p in enumerate(ch): add(mus, S.note('piano', p, 4 * B, .32), t0 + j * .06, .5, -.2 + j * .12)
    for k, d in enumerate([2, 1, 3, 1]):
        tt = t0 + (k + .5) * B
        if 20.0 <= tt < 20.5: continue
        add(mus, S.note('kalimba', ch[d] + 12, 1.2, .38), tt, .35, .25)
add(mus, S.note('hand_chimes', 86, 2.5, .45), 20.5, .4, 0); add(mus, S.note('hand_chimes', 90, 2.5, .4), 20.62, .35, .2)
for j, p in enumerate([50, 57, 62, 66, 69]): add(mus, S.note('piano', p, 4.0, .35), 24.6 + j * .08, .5, -.2 + j * .1)
fade = np.ones(N); i0 = int(20.0 * SR); i1 = int(20.5 * SR); fade[i0 - int(.3 * SR):i0] = np.linspace(1, 0, int(.3 * SR)); fade[i0:i1] = 0; fade[i1:i1 + int(.2 * SR)] = np.linspace(0, 1, int(.2 * SR))
mus *= fade[:, None]; mus[-int(2 * SR):] *= np.linspace(1, 0, int(2 * SR))[:, None]
def chirp(d=.08, f0=3800, f1=5200): x = t_(d); f = np.linspace(f0, f1, len(x)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 2)
for k in range(14): t0 = rng.uniform(.2, 27); [add(fol, chirp(.05 + .04 * rng.random(), 3400 + 900 * rng.random(), 4800 + 900 * rng.random()), t0 + j * .1, .05, rng.uniform(-.7, .7)) for j in range(2 + int(rng.random() * 3))]
add(fol, norm(bp(noise(.6), 1500, 6000) * np.sin(np.pi * t_(.6) / .6)), .3, .08, -.2)                      # 1 curtain rings slide
for k in range(18): add(fol, norm(hp(noise(.01), 3000) * env_exp(.01, .002)), 4.0 + k * .11 + rng.random() * .05, .05, .1)   # 2 seeds rattle
for k in range(3): x = t_(.35); add(fol, norm(bp(noise(.35), 900, 5000) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 30 * x))) * np.sin(np.pi * x / .35)), 7.0 + k * .7, .12, 0)   # 3 knife shaving gud
for k in range(60): add(fol, norm(hp(noise(.008), 2500) * env_exp(.008, .002)), 9.6 + rng.random() * 3.3, .07 * rng.uniform(.3, 1), rng.uniform(-.3, .3))   # 4 sesame crackle
bub = lp(noise(3.5), 600); x = t_(3.5)                                                                   # 5 jaggery bubbling + sizzle
for k in range(40): i = int(rng.uniform(0, 3.3) * SR); g = np.sin(2 * np.pi * rng.uniform(180, 420) * t_(.06)) * env_exp(.06, .02); bub[i:i + len(g)] += g * .6
add(fol, norm(bub * np.minimum(1, x / .3) * np.minimum(1, (3.5 - x) / .4)), 13.0, .12, 0); add(fol, norm(hp(noise(3.5), 3000) * .4), 13.0, .03, .2)
add(fol, norm(lp(noise(.25), 700) * np.sin(np.pi * t_(.25) / .25)), 17.0, .1, 0); add(fol, norm(lp(noise(.25), 700) * np.sin(np.pi * t_(.25) / .25)), 18.2, .1, 0)   # 6 palms press
for k in range(3): add(fol, S.note('glass', 96 + 3 * k, .6, .3), 17.4 + k * .09, .15, .3)                 # bangles clink
w = lp(noise(4.0), 500) * (.5 + .5 * np.sin(2 * np.pi * .4 * t_(4.0))); add(fol, norm(w * np.minimum(1, t_(4.0) / 1.0)), 24.0, .07, 0)   # 8 wind
m = mus * .8 + fol; m /= np.abs(m).max() + 1e-9; m *= .9
m = np.stack([limit(m[:, 0], .95), limit(m[:, 1], .95)], 1)
sf.write(sys.argv[1] if len(sys.argv) > 1 else 'soundtrack.wav', m.astype(np.float32), SR); print('soundtrack', DUR, 's')
