# तिल-गुड़ की सुबह · anime cooking Short (Kathaverse, Makar Sankranti)

**Mood line:** a quiet winter morning on Sankranti. Sun spills through a small Indian kitchen window, sesame turns golden in a brass kadhai, jaggery melts into amber syrup, two hands roll warm laddoos, and kites drift across a pale blue sky. No talking. Every frame should work as a wallpaper.

Format: **9:16 vertical, 28 s, 8 shots**. People: **hands only, no faces**. Palette: day, warm cream, peach, pale green, with golden sunlight as the single light source.

## What's ready in this folder

| File | What it is |
|---|---|
| `soundtrack.wav` | The finished 28 s sound bed, timed to the shot list below: soft piano and kalimba at 70 bpm, morning birds, and foley on every action (curtain, sesame rattle, knife on jaggery, sesame crackle, bubbling syrup, bangles, a 0.5 s quiet beat before the payoff, chime, wind). Drop the clips on it in order and they line up. |
| `soundtrack.py` | How the soundtrack was made (rebuild it from a Lemo-Opuscar clone) |
| `endcard-9x16.png` | 1.5–2 s end slate: the Kathaverse logo, "मकर संक्रांति की शुभकामनाएँ", "तिल-गुड़ घ्या, गोड गोड बोला", "फॉलो करें · Kathaverse" |

You only need to generate the 8 clips. vidIQ is out of credits, so use any AI video app (Higgsfield/Seedance, Kling, Runway, Pika, Hailuo…), ideally image-to-video: make the still first, then animate it.

## Shot list (matches `soundtrack.wav`)

| # | Seconds | Shot | Camera move | Sound |
|---|---|---|---|---|
| 1 | 0.0–3.5 | Curtain pulled aside; winter sun floods a small kitchen window; kites in a pale sky | slow push-in | curtain rings, birds |
| 2 | 3.5–6.5 | Macro: steel bowl of white sesame seeds glinting in sunlight | slow push-in | seeds rattle |
| 3 | 6.5–9.5 | Macro: a knife shaves flakes off a dark golden block of jaggery on a wooden board | locked, shallow focus | knife scrape |
| 4 | 9.5–13.0 | Sesame toasting in a brass kadhai; a wooden spoon stirs once; seeds hop and turn golden | slow push-in | soft crackle |
| 5 | 13.0–16.5 | Jaggery melting into glossy amber syrup; bubbles rise; steam curls into the light | slow push-in (the most alive shot) | bubbling, sizzle |
| 6 | 16.5–20.0 | Two hands with glass bangles roll a warm sesame laddoo between the palms | locked close-up | palms press, bangles clink |
| 7 | 20.5–24.5 | Payoff: brass thali of til-gud laddoos with sparkle highlights, a small lit diya, window kites behind | slow pull-out (after 0.5 s quiet) | silence, then chimes |
| 8 | 24.5–28.0 | Cozy cutaway: kites rise over sunlit rooftops; one red kite tugs on its string | slow tilt up | wind, music resolves |

Then the end slate (`endcard-9x16.png`) for 1.5–2 s.

## Prompts (one per shot, paste as they are)

Shared look: keep it identical in every prompt so the shots match.

**1 · Establish**
```
2D hand-painted anime film still, cinematic, vertical 9:16, a hand pulls a thin cotton curtain aside from a small window in a simple Indian kitchen at sunrise, golden winter sunlight floods in, a pale blue sky outside full of colourful paper kites, a steel water pot and a brass lota on the window sill, soft bloom, light leaks, dust motes in the light beam, shallow depth of field, slow push-in, calm cozy morning mood, warm cream, peach and pale green palette, highly detailed painted background, gentle movement. Avoid: 3D, photorealistic, text, extra fingers, fast motion, faces.
```
**2 · Sesame**
```
2D hand-painted anime film still, cinematic, vertical 9:16, macro close-up of a steel bowl filled with white sesame seeds on a wooden counter, golden morning sunlight from a window, tiny sparkle highlights on each seed, soft bloom, blurred foreground, shallow depth of field, slow push-in, calm cozy morning mood, warm cream and peach palette, highly detailed. Avoid: 3D, photorealistic, text, fast motion.
```
**3 · Jaggery**
```
2D hand-painted anime film still, cinematic, vertical 9:16, macro close-up of a knife shaving thin flakes off a dark golden block of jaggery on a worn wooden board, glossy crystalline texture, golden morning sunlight, crumbs catching the light, shallow depth of field, one slow knife stroke, calm cozy morning mood, warm cream, amber and peach palette, highly detailed. Avoid: 3D, photorealistic, text, extra fingers, fast motion, faces.
```
**4 · Toasting**
```
2D hand-painted anime film still, cinematic, vertical 9:16, close-up of white sesame seeds toasting in a shiny brass kadhai on a small flame, a wooden spoon stirs once, seeds hop gently and turn golden, a faint wisp of smoke in the sunbeam, soft bloom and lens flare on the brass rim, shallow depth of field, slow push-in, calm cozy morning mood, warm cream and golden palette, highly detailed. Avoid: 3D, photorealistic, text, fast motion.
```
**5 · Syrup (the most alive shot)**
```
2D hand-painted anime film still, cinematic, vertical 9:16, close-up of jaggery melting into glossy amber syrup in a brass kadhai, slow bubbles rising and popping, oversaturated golden highlights, steam curling up into a beam of morning sunlight, sparkle on the syrup surface, shallow depth of field, slow push-in, calm cozy morning mood, warm amber, cream and peach palette, highly detailed. Avoid: 3D, photorealistic, text, fast motion.
```
**6 · Rolling**
```
2D hand-painted anime film still, cinematic, vertical 9:16, close-up of two hands wearing thin coloured glass bangles rolling a warm sesame laddoo between the palms, sesame seeds sticking to the golden-brown surface, a steel plate of finished laddoos blurred in the foreground, golden morning window light, soft bloom, shallow depth of field, gentle rolling motion, calm cozy morning mood, warm cream and peach palette, highly detailed. Avoid: 3D, photorealistic, text, extra fingers, faces, fast motion.
```
**7 · Payoff**
```
2D hand-painted anime film still, cinematic, vertical 9:16, a brass thali piled with round til-gud laddoos glistening with sparkle highlights, a small lit clay diya beside it, marigold petals, warm steam rising, a sunlit window behind with colourful kites drifting in a pale blue sky, soft bloom, light leaks, slow pull-out, calm festive morning mood, warm cream, gold, peach and pale green palette, highly detailed painted background. Avoid: 3D, photorealistic, text, fast motion.
```
**8 · Kites**
```
2D hand-painted anime film still, cinematic, vertical 9:16, view from a rooftop terrace of many colourful paper kites rising into a clear pale blue winter sky over sunlit flat rooftops of an Indian town, one red kite in the foreground tugging on its string, soft clouds, golden morning light, lens flare, slow tilt up, calm joyful mood, warm cream, sky blue and peach palette, highly detailed. Avoid: 3D, photorealistic, text, fast motion, faces.
```

Tips: generate 4–6 s per shot and trim to the seconds above. For consistency, make shot 1's still first and reuse it as the style reference ("start frame" or "ingredient") for the others.

## Edit

1. Put `soundtrack.wav` on the timeline, then the 8 clips in order with straight cuts or gentle dissolves, then `endcard-9x16.png` (~2 s).
2. Over everything: light film grain, a slight bloom and a soft vignette, so clips from different generations match.
3. Optional small caption at the top: `↻ तिल-गुड़ की सुबह ˚. ✦`. Export 1080×1920, H.264. The `reel-export` skill in this repo checks the export.

## Upload text

**Title:**
```
तिल-गुड़ की सुबह ☀️🪁 मकर संक्रांति anime #shorts
```
**Description:**
```
सर्दी की सुबह, धूप, पतंगें, और तिल-गुड़ के लड्डू ✨
तिल भूनो · गुड़ पिघलाओ · लड्डू बाँधो · तिळगूळ घ्या, गोड गोड बोला!
मकर संक्रांति की शुभकामनाएँ 🪁

पूरी कहानी: "मकर संक्रांति 14-15 जनवरी को ही क्यों?" और "तिल-गुड़ के लड्डू की कहानी", Kathaverse पर।
#shorts #MakarSankranti #मकरसंक्रांति #anime #animecooking #तिलगुड़ #Kathaverse #asmr
```
Post it on Sankranti morning, or a day before, as the light, shareable companion to the two explainers.
