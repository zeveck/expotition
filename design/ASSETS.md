# Assets

Image pricing (estimated, 2026-12-14): imagegen2 gpt-image-2.6-flare at medium 1024² is about $0.05 a picture (rounded up); larger or high quality pictures are counted at $0.10 to $0.20. ElevenLabs (Creator plan) credits are counted at audiogen's rates: about $0.30 a minute of music and $0.12 a sound effect. claygen is free (counted as sculpting rounds).

| ID | File | Tool | Prompt (short) | Tries | Est. cost |
|---|---|---|---|---|---|
| C-pooh (style anchor) | game/assets/style-anchor.png | imagegen2 | plump bare honey-gold 1920s teddy, clay | 1 | $0.05 |
| C-piglet | .gamegen/candidates/concepts/piglet.png | imagegen2 | very small bare pale-pink pig | 1 | $0.05 |
| C-eeyore | .gamegen/candidates/concepts/eeyore.png | imagegen2 | grey toy donkey, tail on a nail | 1 | $0.05 |
| C-owl | .gamegen/candidates/concepts/owl.png | imagegen2 | solemn tawny owl | 1 | $0.05 |
| C-rabbit | .gamegen/candidates/concepts/rabbit-v2.png | imagegen2 | grey-brown wild rabbit (v1 too yellow) | 2 | $0.10 |
| C-tigger | .gamegen/candidates/concepts/tigger.png | imagegen2 | lanky stripy toy tiger | 1 | $0.05 |
| C-robin | .gamegen/candidates/concepts/robin.png | imagegen2 | 1920s boy, smock, shorts, wellies | 1 | $0.05 |
| C-woozle | .gamegen/candidates/concepts/woozle.png | imagegen2 | lilac woolly tea-cosy creature, question-mark tail | 1 | $0.05 |
| C-heffalump | .gamegen/candidates/concepts/heffalump.png | imagegen2 | heather-plum pear-shaped beast, leaf ears, trumpet snout | 1 | $0.05 |
| C-bee | .gamegen/candidates/concepts/bee.png | imagegen2 | plump clay bumble bee | 1 | $0.05 |
| audio (56 files) | game/assets/audio/music/ (6 loops), game/assets/audio/sfx/ (50) | audiogen (ElevenLabs Creator) | 6 music loops, 3 ambience beds, 47 effects; three area tracks remade for clean loops | 70 generations | $10.67 |
| claygen cast (10) | .gamegen/candidates/models/, sprites in .gamegen/candidates/sprites/ | claygen | pooh ~9 rounds, piglet 6, tigger 7, eeyore 6, owl 4, rabbit 5, robin 9, woozle 4, heffalump 7, bee 3 | – | free |

| bg-1 | game/assets/bg/bg-1.png | imagegen2 | Hundred Acre Wood backdrop, golden autumn | 1 | $0.15 |
| painted set (26 files) | game/assets/bg/ (bg-2..4, title-bg, bg-select, bg-end, mid-1..4, ground-1..4, endcaps, pit-wall, house, robin-door) | nanogen (imagegen2 out of credits) | 1–2 takes each, seams repainted | ~21 | $1.20 |
| item concept sheets | .gamegen/candidates/concepts/props-a-items.png, props-c-items.jpg | imagegen2 + nanogen | items, rosette, pole, signposts | 2 | $0.09 |
| items, pole, signposts, mound, muffler ends, redbreast (13) | .gamegen/candidates/sprites-props/ | claygen | 2–5 rounds each | – | free |

Note: the OpenAI account behind imagegen2 ran out of credits partway; nanogen is used for painted art from here.

Scenery: 16 claygen props (logs, stump, branches, snowy variants, stone, drift, snow clump, thistle patch, burrow, honey tree), concept sheets via nanogen | $0.07

| holds: concept sheet d, 6 presents, big parcel, rosette, 7 hold variants, three-quarter pass (17 puppets) | .gamegen/candidates/ (sprites-3q, sprites-props, sprites) | imagegen2 + claygen | 1 sheet | $0.05 |

Running total: $12.97
- leaf-pile (area 1 drift, Rabbit's dive): imagegen2 gpt-image-2.6-flare high, transparent, with the clay drift as reference → game/assets/props/leaf-pile-still.png. ~$0.19. (OpenAI credits re-added by the person.)

## Change 2026-12-15: Kanga and Roo

| Asset | File | Tool | Notes | Takes | Cost |
|---|---|---|---|---|---|
| C-kanga-roo | .gamegen/candidates/concepts/kanga-roo-v2.png | imagegen2 | bare rosy-fawn toy kangaroo, cream front, long tail, Roo peeping from the pouch (v1 too orange and grinning) | 2 | $0.10 |
| pickup-sandwich | game/assets/audio/sfx/pickup-sandwich.mp3 | audiogen | paper crinkle and a soft chime; trimmed, peak -3 dBFS | 1 | $0.12 |
| roo-squeak | game/assets/audio/sfx/roo-squeak.mp3 | audiogen | a small happy squeak (played higher hopping out, lower hopping home) | 1 | $0.12 |
| C-props-e | .gamegen/candidates/concepts/props-e.png | nanogen | concept sheet: sandwich, mittens, hollow log, basket, Rabbit's list and pencil | 1 | $0.05 |
| kanga | game/assets/sprites/kanga-*.png, sprites-3q/kanga-* | claygen | Roo in the pouch; idle, run (bounding hop), jump, fall, flinch, cheer; 3q idle, cheer; 5 rounds, re-made for tail and feet | 6 | $0 |
| kanga-alone | game/assets/sprites/kanga-alone-*.png | claygen | empty pouch; wait (leaning back on her tail), idle | 2 | $0 |
| roo | game/assets/sprites/roo-*.png | claygen | idle, run, jump, fall, flinch, cheer, hop-out, hop-in | 4 | $0 |
| kanga-hold | game/assets/sprites/kanga-hold-*, sprites-3q/kanga-hold-* | claygen | Roo standing up in the pouch over the present; idle, walk, lift, give; 3q idle, give | 4 | $0 |
| present-kanga | game/assets/props/present-kanga-* | claygen | ink blue (0x46608A) with the red ribbon | 1 | $0 |
| mittens | game/assets/props/gift/mittens-* | claygen | a pair on a string, red and cream | 3 | $0 |
| sandwich | game/assets/props/sandwich-* | claygen | paper-wrapped, tied with string | 1 | $0 |
| nook, nook-snowy | game/assets/props/nook*-* | claygen | hollow log, open at one end; opening box x 23-353, y 74-194 of 424x205 | 8 | $0 |
| basket, basket-snowy | game/assets/props/basket*-* | claygen | wicker, checked cloth | 5 | $0 |

Change total so far: $0.39 (running total $13.36)
| kanga-scene | game/assets/sprites-3q/kanga-scene-* | claygen | tidy: Kanga on her tail smoothing Roo's ears, Roo holding a sandwich | 5 | $0 |
| six scene models | game/assets/sprites-3q/{pooh,piglet,eeyore,owl,rabbit,tigger}-scene-* | claygen | eat, count, munch, read, list, bounce (three-quarter, front-right) | 19 | $0 |
