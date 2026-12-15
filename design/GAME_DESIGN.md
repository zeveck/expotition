# An Expotition to the North Pole

*Six friends, one Forest, and a present for Christopher Robin.*

## Pitch

It's nearly Christmas in the Forest, and the friends want to give Christopher Robin a present. Owl says the very best presents are kept at the North Pole, and Pooh discovered the North Pole once already, so it can't be hard to find again. You pick a friend and run, hop, float, flap, plod or bounce from Pooh's front door through the snowy woods to the Pole, gathering the things that friend loves best along the way. Everyone plays a little differently, and everyone has a way through each part of the Forest that only they can take. Nobody can be hurt: bees, Woozles and a Heffalump only make you flinch. When all six have brought a present home, everyone opens them together with Christopher Robin.

## Settings

- Platform: both (desktop with keyboard or controller; phones and tablets in landscape with touch)
- Target: web (plain HTML and JavaScript, ES modules, no build step)
- Stop-motion: yes. 3D: no. A 2D side-scroller drawn with clay sprites rendered from claygen models.
- Scope: medium. There are six runs (one per friend) of 4 areas each, **about 3 to 4 minutes a run**, plus the story and the ending: **about 20 to 25 minutes for all six** (arithmetic under "Structure").
- Kinds: platformer
- Budget: $25 for generated art and audio ($5 of it allowed for the design-page mock pictures)
- Tools available: imagegen2 (OpenAI) and nanogen (Gemini) for pictures, claygen for every clay model and sprite (free), audiogen (ElevenLabs, Creator plan) for music and sound, Pillow for repacking strips, seams, end caps, icons and the sprite metadata, playwright-cli for play-testing, ffmpeg for the trailer and music loops. anim8gen isn't needed (every animated thing is clay).
- Gamepad: yes. Feedback: on.
- Credit: Rich Conlan
- Decisions made on the player's behalf:
  - All **six** friends are playable. The request says "five friends" but names six, with Tigger allowed.
  - **Name:** *An Expotition to the North Pole*, from the 1926 chapter. "Winnie-the-Pooh" stays out of the title because it is a trademark. The credits say "after *Winnie-the-Pooh* by A. A. Milne (1926), with drawings by E. H. Shepard". (As built: no "not connected with Disney" line anywhere; the person had it removed, 2026-12-15: the public-domain credits say enough.)
  - **No spoken voices.** The friends talk in speech bubbles (short Milne-flavoured lines), each with a soft woodwind "pip" of its own, which keeps it far from any known voice.
  - **The winter journey:** golden late autumn at Pooh's door, frost in the Frosty Pines, falling snow in the larch spinney, deep snow at the stream and the Pole.
  - **The present on the select screen** (offered loosely with "perhaps"): kept. A friend who has fetched their present stands holding it, wrapped in their own colour.
  - **Each friend brings Christopher Robin the thing they love best**, which is also what they gather on the way. In the ending, Christopher Robin opens each one, and then he has a present for everybody too.

## The player's fantasy

Being one of the friends on a small, brave, important errand: crossing the whole Forest in the snow, on your own, to fetch the best present there is. You feel clever and cosy, never scared.

## Core loop

- **10 seconds:** run, hop over a log, use your friend's own knack, pick up a honey pot (or haycorn, thistle...), get round a bee.
- **1 minute:** cross one area of the Forest, from its start to its signpost, gathering that friend's things, mostly along that friend's own knack route. A gentle obstacle (bees, a sleeping Heffalump, Woozles) is the area's centrepiece. The signpost at the end shows what you found ("4 of 5"), with "Look again" if you'd like another go.
- **One run (3 to 4 minutes):** four areas, the last ending at the North Pole, where the friend finds the present and lifts it. Back on the select screen they now stand holding it.
- **Session:** six friends, six different ways through the same Forest, six presents (with a gold ribbon for everything found). Then the ending.
- **The one mechanic it lives or dies by:** six movement styles that each feel good and different on the same set of levels, each with its own route per area, with every required jump within reach of the reference mover (below).

## The six friends

Every friend has the same two buttons: **move** and **jump**. Each friend's knack works through Jump, so there's nothing extra to learn. **A plain held jump never triggers a knack**: knacks come only from a second press in the air (Pooh, Piglet, Eeyore, Owl), a fresh press just before landing (Tigger), or a press while running into a drift (Rabbit). A press on the ground is always an ordinary jump. Numbers are in logical pixels at 960x540, with gravity 2200 px/s². Holding Jump gives the full height; a tap gives about 45% of it. Air speed equals run speed (Owl: 220 from take-off), with strong air control for Rabbit and normal air control for the rest.

| Friend | Feel | Run speed | Jump height (flat reach at run speed) | Knack (all on Jump) | Gathers (5 per area, 20 a run) | Present for C.R. |
|---|---|---|---|---|---|---|
| **Pooh** | Steady all-rounder | 230 | 150 (170 px) | **Balloon float:** press Jump a second time in the air and his blue balloon pops up; he drifts down at 70 px/s while Jump is held. Let go and he drops; press again to float again. | Honey pots | A pot of honey (a very little licked off the top) |
| **Piglet** | Small and quick | 250 (+20% "nervous scamper", 300, when a creature is within 240 px) | 120 (165 px) | **Very Small Animal:** a little second hop in the air (one per jump, about 60 px of lift), and he fits through low root-burrows (75 px high) the others go over. Smallest hitbox. | Haycorns | A bag of haycorns |
| **Eeyore** | Slow, steady, unbothered | 190 | 125 (128 px) | **Plants his feet:** press Jump a second time in the air and he **plonks**: he stops rising, drops straight down at 900 px/s and lands braced. He stays **planted while Jump is held**: he plods on at 120 px/s, nothing can push or bump him ("Thought so."), and creatures pass through him. Let go to walk normally. To plant from standing: hop, then press again (a little hop and a plonk). He also never slips on ice and walks through thistle patches at full speed. | Thistles | A bunch of thistles ("in case") |
| **Owl** | Waddles, then flies | 160 on the ground; 220 in the air, from take-off | 130 (151 px) | **Flap:** press Jump in the air to flap up (up to 4 flaps before landing, each about 70 px of lift); keep Jump held after a flap to glide down at 140 px/s. | Letters | A letter reading "A HAPY CRISMUS" |
| **Rabbit** | Fast and busy | 300 | 140 (214 px), with strong air control | **Digger:** press Jump while running into a snowdrift (grounded, touching it, and holding towards it) and he dives in, tunnels through at full speed with a spray of snow, and pops out on the far side. Standing still or moving away, Jump is an ordinary jump (so he can hop onto a drift). Some drifts hide tunnels to his own route, with carrots buried in them. | Carrots | A basket of carrots |
| **Tigger** (1928) | Bouncy | 250 | 210 (218 px) | **Bounce:** a fresh press of Jump in the **0.12 s before landing** (the same window as everyone's jump buffer) bounces him up again at 1.2× height (252 px; 239 px reach), on ordinary ground only; **each bounce in a row goes higher** (1.2×, then 1.35×, then 1.5×: 252, 283, 315 px, the bounce sound a little higher each time), and a landing without a bounce, a bump or a fall starts the run again; within 70 px of a bank the top step (1.5×) is held back to 1.35×, so a bounce never carries him clear across a bank into the water or a pit; a spring off a creature neither counts nor breaks the run (added at the person's request: "Tigger should probably go higher each successful bounce"). On a stepping stone, the log bridge or a **bank** (the last 240 px of ground before water or the pit), stones wobble and snow is soft: that press is an ordinary buffered jump. With the same press, landing on a Woozle or either Heffalump springs him to 280 px (they only say "Oh!"); without it, touching a creature is an ordinary bump. Holding Jump through a landing does nothing special. | Jars of Extract of Malt | A jar of Extract of Malt |

**Speech bubbles on a flinch** (one per bump, never stacked): Pooh "Oh, bother!", Piglet "Oh d-d-dear!", Eeyore "Thought so.", Owl "Most Unpleasant!", Rabbit "Well, really!", Tigger "Worraworraworra!"

### Hitboxes (every limit below is derived from these)

Boxes are centred on the sprite's anchor (the feet), bottom at the feet, in logical px. They're narrower than the sprites: a friend stands while any part of the hitbox's base is over support, and gaps are measured from the hitbox's front edge. Visible sizes are measured from the rendered strips.

| Who | Hitbox w × h | Visible sprite (w × h) | Notes |
|---|---|---|---|
| Pooh | 44 × 100 | about 60 × 110 | |
| Piglet | 34 × 62 | about 40 × 72 | the only friend under 75 (burrows) |
| Eeyore | 70 × 105 | about 134 × 120 | wide, so his hooves, not his chest, decide an edge |
| Owl | 44 × 85 | about 55 × 100 | smallest of the others: burrow openings must stay under 85 |
| Rabbit | 44 × 100 | (to measure) | |
| Tigger | 44 × 105 | (to measure) | |
| Woozle | 50 × 55 | about 80 × 74 | overlap only |
| Heffalump, walking | 170 × 200 | about 193 × 246 | overlap only; while sitting it bumps no one |
| Bee | 26 × 24 | about 38 × 38 | overlap only |
| Snow clump | 40 × 30 | about 60 × 30 | overlap only |

Derived: **burrow openings 75 px** (Piglet 62 + 13; Owl, the smallest other friend, is 85). **Bees' lowest point at least 150 px above the ground** (tallest hitbox 105, plus 45). **Stones 150 px wide** (more than twice Eeyore's box). **Respawn markers at least 30 px plus half a hitbox from an edge.** Creatures are never solid: they overlap, never block, and pass through friends.

### The reference mover (every required move fits all six)

The main path is built for the weakest of all six friends in each measure, with no knack:

- **Lowest jump:** Piglet, 120 px. **Shortest flat reach** (toe-at-the-edge take-off, full held jump at run speed): Eeyore, 128 px. **Slowest on the ground:** Owl, 160 px/s.
- **Limits on the main path:** steps at most **85 px** up; gaps at most **90 px** edge to edge; a gap and a step together at most **70 px across and 50 px up**. Every hazard window is timed for a friend walking at **160 px/s** from where the hazard comes into view to safely past it. Bee loops leave at least 150 px of clear height to walk under.
- **Overshoot:** with water or a pit beyond a landing, every friend's full held jump, including from the end of coyote time (0.1 s), must land on it, with the **landing assist** (below). Stepping stones are **150 px wide with gaps of 75 px** (a 225 px period). Worst case, the box's back edge falls short of the next stone's far end by 243 − 225 = 18 px for Tigger (218 reach + 25 px of coyote travel) and 244 − 225 = 19 px for Rabbit, both inside the 24 px assist. Tigger never bounces from a stone or a bank, so his bounce never meets a stone run. Pooh's float and Owl's flaps are deliberate and steerable, so they aren't counted.
- **Landing assist (everyone):** when a falling friend's hitbox would miss a stepping stone, the sleeping Heffalump's back or a narrow ledge (under 200 px wide) by up to 24 px past either end, with its feet within 12 px above the top, it is nudged onto the end. It never applies to ordinary wide ground.
- **Thistles and ice** (Eeyore ignores both): in a thistle patch others walk at 60% (Owl 96 px/s); a jump from one takes off at full air speed. On ice, top speed is unchanged but ground acceleration is ×0.25 and braking ×0.15 (about 0.5 s to stop or turn); jumping is normal. Thistle and ice patches are never within 200 px before a gap, a step over 40 px, a hazard window or a creature's patrol, and never before an edge with water or the pit beyond it, so no limit above changes.
- The solver and the play-test name all three as the reference (Piglet for heights, Eeyore for gaps, Owl for windows) and always run them, plus Tigger's and Rabbit's full jumps for overshoot.

### Knack routes (one per friend per area)

Every area has six **knack routes**, one per friend: a stretch of 600 to 1,000 px that leaves the main path, goes somewhere only that friend's knack reaches, and rejoins the main path further on, with a different view or a little cameo (a robin, Owl's house window, Rabbit's relations' ears in the snow). All six routes exist in every run; only the current friend's items are shown, and the current friend's route is signalled by a glimpse of their items from the main path: each route's first item is at most 200 px above (or 120 px below) the main path, so it is on screen from the path.

- **Pooh:** float lines over the long drops and gaps, honey pots in the air along the balloon's path.
- **Piglet:** burrow lines under roots and banks (75 px openings), and stepping-hop ledges reached with his second hop.
- **Eeyore:** **plodding lines**: a **gust** stretch (a steady gust of leaves in area 1, a snow gust or a snow chute off a bank later), at least 240 px wide, which pushes anyone who isn't a planted Eeyore back at 340 px/s, on the ground and in the air, faster than any friend moves (Rabbit's 300 included). It is a steady push, not a bump, so bump grace doesn't help, and it only pushes back to the gust's start, on flat ground (nothing within 150 px of an edge on either side). A planted Eeyore plods through at 120 px/s. Plus the thistle patches and icy stretches.
- **Owl:** a branch line high in the trees, reached by flapping, gliding down at its end.
- **Rabbit:** drift tunnels that come up on a bank or a ledge the others can't reach.
- **Tigger:** high ledges reached by bouncing, and springs off Woozles and the Heffalump.

Of each friend's 5 items in an area, 3 lie on their knack route and 2 on the main path at small detours. Rules that keep it safe: a route never needs a knack to get *out* of (it always ends by rejoining the main path or with a drop down onto it), nothing on a route is a hole you can sit in, another friend who reaches part of someone else's route can always drop or walk back (a gust only pushes them back where they came from), and a fall from a route puts you at the nearest respawn marker behind it. **The main path never needs a knack.**

## Controls

The game is played in landscape. Phones in portrait see a friendly "Please turn your phone sideways" card with a drawing of a turning phone.

| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Move left / right | ← → or A D | Two arrow buttons, bottom-left (each 72 CSS px, 16 px from the edge and the safe area, 70% opaque) | Left stick or d-pad |
| Jump (hold for higher; every knack) | Space, ↑, W or Z | Round Jump button, bottom-right (96 CSS px) | ✕ (bottom) |
| Pouch: Roo out / Roo home (Kanga and Roo only) | ↓ or S | Round pouch button with Roo's head, left of Jump (72 CSS px), only in Kanga and Roo's runs | Button 2: □ / X / Y |
| Pause | Esc or P | Pause button, top-right (48 CSS px, inside the safe area) | Options |
| Mute music / sound | M | In the pause menu | In the pause menu |
| Menus | Arrows + Enter/Space, Esc back; mouse click | Tap | Stick/d-pad to move focus, ✕ choose, ○ back |
| Report a bug | Ctrl+Shift+F, or the pause menu | Pause menu | Pause menu |

**Keeping the buttons off the action.** The touch buttons are anchored to the screen's corners in CSS pixels, so on phones wider than 16:9 (844x390 leaves about 75 px each side) they sit mostly in the side bars. On touch the camera puts the friend's footing at about **58% of the view's height** (on desktop and controller, about **70%**, see Camera), and frames the friend at about 40% across. Anything the friend can land on is within 260 px ahead (x ≤ about 700 logical) and at most 50 px below their footing on the main path, which keeps it clear of the Jump button (x ≥ 799 at 667x375; x ≥ 844 at 844x390 with insets) and above the arrows (y ≥ 389 at 844x390 with insets; y ≥ 413 at 667x375). Stepping stones sit at bank height with the water drawn below them. Each area starts with the friend at x ≥ 320, clear of the left buttons. There's a full-screen button on the title screen on phones that support it. Installing is offered in Settings.

Controller prompts show the controller's own names (✕ ○ □ △ drawn as shapes for PlayStation; A B X Y for Xbox and others), switching to keys when a key is pressed and to touch on a touch. Glyphs and arrows are drawn in code, not taken from the font. "Press any key, tap, or press a button" shows on the title. A controller unplugged mid-run pauses the game with "Controller disconnected". Rumble: a tiny one on a bump and on picking up the present, with a Vibration toggle in Settings.

## Structure and difficulty

Each run is the same four areas, the last ending at the Pole. Each area is **6,500 to 7,000 px of main path**. At full speed that takes 22 s (Rabbit) to 42 s (Owl); with a knack route, detours for items, waits at hazards, the area card and the signpost tally, it's about 40 to 60 s an area. A run is about 3 to 4 minutes (Rabbit about 3, Owl and Eeyore about 4), so all six come to about 20 to 25 minutes, plus a minute each for the story and the ending. There are signposts at each area's end, a soft fade, and a title card ("The Frosty Pines") at each start.

1. **The Hundred Acre Wood** (golden late autumn, morning light). Start at Pooh's front door, under the "MR SANDERS" sign. It teaches moving and jumping, and the **current friend's knack only**: one signposted teaching spot, with a one-line prompt bubble in the current input's glyphs ("Press ✕ again in the air to float!"; Eeyore: "Press ✕ again in the air to plant your feet, and keep holding it!"), where the first two items can only be reached with the knack (Eeyore's lie beyond a leaf gust). New: **bees**, which buzz in slow figure-of-eight loops around the honey tree (two loops, each 120 px wide, with at least 150 px of clear height beneath and a clear gap to hop past). The gaps and logs are low.
2. **The Frosty Pines** (frosty afternoon; renamed from "The Six Pine Trees" at the person's request, and named so the sleeping Heffalump stays a surprise; its card reads "in which Pooh goes very quietly"). New: **the Heffalump Trap** itself, a Very Deep Pit with a sleeping **Heffalump** in it. Its back rises and falls a little as it breathes (a slow breath every 2 s, as rendered: 6 frames at 3 fps), making a living bridge you hop across; landing on it makes it mumble in its sleep. Falling into the pit just puts you back on the near edge. Also pine-branch platforms, the first ice patch (well away from the pit), and a bee or two near a second hive, at least 150 px from the pit's edges.
3. **The Larch Spinney** (falling snow, overcast). New: **Woozles**. Two pairs patrol slowly in the spinney, leaving little tracks in the snow, as Pooh and Piglet found. Also snowdrifts, burrows under larch roots, and clumps of snow that slide off branches when you pass under (a shadow shows first, and a bump only makes you flinch).
4. **The Stream** (deep snow, golden late light). New: **stepping stones** in runs of at most 3, with a bank and a respawn marker between runs (some stones bob gently, by 8 px), a log bridge, and the stream itself (falling in is a splash and a pop back onto the bank, as Pooh was fished out with the Pole). An awake **Heffalump** ambles back and forth on the bank, well away from the water (see below). It ends at **the North Pole**, a pole stuck in the bank with Christopher Robin's sign, and the present tied with ribbon beneath it.

**The sleeping Heffalump's back** (area 2) is a moving one-way **height field**, not a flat box. `sprite-meta.js` holds, for each of the 6 sleep frames, the top of the body every 8 logical px, read from the strip's alpha. The **standable span** is the run of columns whose top is within 40 px of the highest point (rump to shoulders, about 170 px wide); the head and tail curve away below, under the gaps. Within the span the friend's feet follow the field, smoothed so no column is more than 12 px above its neighbour (a steeper rise becomes a short ramp), so crossing is a gentle up and down. The breath moves the ridge by about 5 px. The field changes on the frame step and carries a standing friend by its change; a friend stays grounded for 2 ticks after a downward step. **Pit layout:** the span's highest point is 30 to 50 px below both edges; the gap from each edge to the span is at most 45 px; edge to edge is at most 260 px, so a full jump from the near edge lands on the back or the far ground, and a friend who simply walks off the near edge drops onto the back. Climbing out is a gap and a step together (at most 45 across and 50 up), inside the main-path limits. The far ground runs at least 300 px flat beyond the pit (for Tigger's 280 px spring). A fall into the pit puts you on the near edge's respawn marker.

**The awake Heffalump** (area 4) can never block the way. It ambles at 40 px/s for 3 s (at most 120 px, its walk clip at 8 fps), then **sits down to look at the snow for 3 s** on a steady rhythm; while it sits it bumps no one. If you bump it while it's walking, you flinch, it says "Oh!", and it sits down at once for 3 s; it doesn't stand up again while a friend overlaps it. Its walking hitbox is 170 px wide, so Owl at 160 px/s crosses it (170 + 44 px) in about 1.3 s. Tigger can also spring off it.

**Creatures** are never solid (overlap only) and never stop anyone; their patrols are capped: Woozle patrols at most 200 px, the awake Heffalump's amble at most 120 px, bee loops 120 px wide. No patrol is over stones, a bridge or the Heffalump Trap, or within 150 px of an edge with water or a pit beyond it.

**Difficulty curve:** area 1 has single obstacles and wide landings; by area 4 there's an obstacle and a jump together (a stone run between Woozle patrols on the banks, the Heffalump's amble on the bank before the stream). There is never a lose state.

**Keeping it gentle:**
- **A bump** (bee, Woozle, Heffalump, snow clump) is a flinch: the friend jolts back up to 40 px with a little hop, says their line, and can't be bumped again for 1.2 s. **The push-back never carries the hitbox past the edge of its current support**: on a stone, the Heffalump's back, a ledge or near an edge, it's a flinch on the spot. **They keep everything they've gathered**: nobody is ever hurt or loses anything. A planted Eeyore doesn't flinch at all.
- **Falling** into the stream or the pit: after a 0.6 s splash or poof, you're put back **standing** at the **nearest respawn marker behind the fall**, with 0.5 s of grace (no bumps). Respawn markers are placed by hand in each area's data on still ground: one before every gap, the pit and each stone run (and on every bank between stone runs), and otherwise one at least every 400 px of main path; never on stones, bridges, the Heffalump, ice or thistles, within 30 px plus half a hitbox of an edge, or inside a creature's zone (its patrol plus its body plus 60 px each side). Creature zones are never near an edge, so the marker before any fall is never in one. Nothing that moves ever records a respawn point.
- **Every required jump fits the reference mover** (above). Knack routes hold most of the items; the main path never needs a knack.
- **Ledges:** a character is always either standing (and can jump) or falling. Coyote time is 0.1 s, and a jump pressed up to 0.12 s before landing still counts (for Tigger on ordinary ground, that early press is his bounce).

## Win, lose and progress

- **Gathering:** the HUD shows this area's count ("3 of 5"). At each signpost a little tally card shows the area's count; 5 of 5 gets a flourish (a sparkle and a rising chime). An area crossed with no bumps adds a line, **"Not a single bump!"**, with a small sparkle; it's remembered per area as a little star, and nothing is ever taken away for a bump. The card offers **"On we go"** and **"Look again"** (play this area again from its start; the best is kept). Every item counts towards the friend's best.
- **Win a run:** reach the North Pole. The friend lifts the present, the music swells, the snow sparkles, and a card says "Pooh has found a present for Christopher Robin!" with the count ("and 17 of 20 honey pots, which he will try not to eat"). Then they're back on the select screen, holding the present.
- **Going back for more:** choosing a friend who has their present offers "Start from Pooh's door" or **"Go to <area>"** for each of the four areas (each showing its count and star). A "Go to" run plays just that area and ends at its tally card ("Look again" or "Back to the friends"); for the Stream it ends at the Pole's signpost without the present scene.
- **Gold ribbon:** when a friend's best counts add up to 20 of 20, their present gets a gold ribbon on the select screen, and in the ending their gift is the bigger one, with an extra line of their own.
- **Win the game:** all six presents fetched. The ending plays straight after the sixth run (and can be watched again from the select screen with "Open the Presents").
- **Lose:** never. Bumps flinch, falls pop you back.
- **Saved** in `localStorage` (key `expotition-v1`, versioned): each friend's present (yes/no), **best count per area** (their best is the sum, out of 20) and **bump-free stars per area**; the area reached on an unfinished run (choosing that friend offers "Carry on from the Larch Spinney" or "Start again from Pooh's door"); whether the story intro and the ending have been seen; settings (music, sound, vibration).

## Screens

All lettering is drawn in code with the bundled fonts; no picture has words in it. **Text sizes** (the canvas is drawn at about 0.69 to 0.72 scale on phones): menus, labels, the HUD, prompts, the tally card, the story text and speech bubbles are in **Patrick Hand at 24 logical px or more** (about 17 CSS px on a 667x375 phone); **IM Fell English** is only for the logo, the area cards, story page headings and *The End*, at 40 px or more.

The title, Choose a Friend, the story pictures and the ending use **three-quarter presentation sprites** (front-right, mirrored for front-left; see the asset list); play uses the side-view strips.

- **Loading:** a cream page with the title in ink, and a small running clay Pooh as the bar fills (the fonts, the title backdrop, the six three-quarter idle and hold-idle strips and Pooh's run load first).
- **Title:** a painted claymation diorama of the snowy Forest (character-free) with the six clay friends standing in it, three-quarter on, idling, and the logo *An Expotition to the North Pole* drawn in code. A small "Press any key, tap or press a button" pulses beneath. Buttons: Play, How to Play, Settings, Credits. (On phones: a full-screen button too.)
- **Story** (first Play only, and from How to Play later): three short storybook pages on cream paper, each with a small picture made from a crop of a painted background with three-quarter clay sprites placed in it. *It was nearly Christmas in the Forest... "We ought to give Christopher Robin a present," said Pooh... Owl said that the best presents were kept at the North Pole, which Pooh had Discovered once already, so it oughtn't to be hard to find again.* Skip with any button.
- **Choose a Friend:** the six friends stand in a row on a painted snowy clearing, each on its own little clay mound, idling. The focused one steps forward, and a paper label gives their name, knack in one line ("Floats on his balloon"), what they love, their best ("Honey pots 17 of 20") and **four area dots with each area's count** (and its star). Done friends hold their present (their own colourway), with a gold ribbon for 20 of 20; choosing one offers "Start from Pooh's door" or "Go to <area>". A friend with an unfinished run shows a small signpost with the area reached. Once all six are done, an **"Open the Presents"** button appears. Back returns to the title.
- **Area card:** the area's name in storybook lettering over a fade, 1.5 s.
- **Play HUD:** top-left, a small icon of the friend's item and this area's count ("3 of 5"); top-centre, a row of four dots for the areas; top-right, the pause button. Nothing else.
- **Signpost tally card:** the count, the flourish at 5 of 5, "Not a single bump!" when earned, and "On we go" / "Look again".
- **Pause:** Resume, Restart this Area, Choose a Friend, Music on/off, Sound on/off, How to Play, Report a bug.
- **Present found:** described under "Win".
- **The ending:** see below.
- **Settings:** music, sound, vibration, Install as an app (where possible), Report a bug, and "Forget my progress" (asks twice).
- **How to Play:** move, jump, each friend's knack in one line with a small sprite, and "Nobody ever gets hurt. A bump just makes you flinch." It shows the current device's controls, plus the controller line ("Plug in a controller and press any button; best in Chrome or Edge") and "Ctrl+Shift+F: report a bug".
- **Credits:** "An idea by Rich Conlan". Made with gamegen and claygen (claymation-style models made in code). After *Winnie-the-Pooh* by A. A. Milne (1926) and *The House at Pooh Corner* (1928), with drawings by E. H. Shepard. Fonts: IM Fell English and Patrick Hand (SIL Open Font License). (As built, 2026-12-15: gamegen, claygen and claymation, which claygen is adapted from, are links inside their lines; no Disney line.) (No ElevenLabs line: the audio is made on a paid plan.)

### The ending

A clearing by Christopher Robin's door in the snow, at dusk, with soft lamplight (a warm radial glow that flickers slowly: it changes at most every other stop-motion frame, by about ±10%). It plays in the game engine with the clay sprites, about 60 seconds, and any button advances a line:

1. Christopher Robin comes out (the door creaks softly) and the friends walk in one by one carrying their presents (their side-view hold-walk clips: Eeyore with his on his back, Owl hover-flapping with his in his talons), then turn three-quarter on and set it down on the snow in a row in front of Christopher Robin (their give clips; the present then becomes its own sprite on the ground at a fixed offset). Speech bubbles: "We went to the North Pole," said Pooh. "It was an Expotition."
2. Christopher Robin opens them one at a time: his open clip is a **kneel with his hands at ground level**, so he opens each present where it was set down (the present's own open clip plays in place, from its closed frame). The lid pops off with a puff of snow, the gift rises out, and its friend beams (their base cheer clip, then their base idle; one line each: Owl's letter reads "A HAPY CRISMUS", and Christopher Robin says it is the best spelling he has ever seen). A gold-ribbon friend's gift is the bigger one, with an extra line (Pooh: "Twenty pots," said Pooh, "and hardly any of them licked.").
3. Then Christopher Robin goes in and comes back carrying a big parcel of his own (the `robin-hold` variant: walk, then give to set it down): **one present for everybody**, which he kneels to open. It's a long red woollen muffler, long enough to go round all of them at once. (He knitted it with some help, and it's very long.)
4. The final picture: everybody in a row, three-quarter on, wrapped in the one long muffler in the snow under the lamplight, snow falling, with *The End* in storybook lettering and a gentle ending line ("...and they all went in for something to eat, because it was, as Pooh said, very nearly Eleven o'Clock."). Then back to the select screen, with all six presents shown.

(The muffler is a knitted red band drawn in code as a smooth curve through each character's **chest point** (measured once from their three-quarter idle frame and stored in `sprite-meta.js`), in front of the row, with ribbing and a soft lumpy edge, and a clay still of its two fringed ends at the two ends.)

## Juice

- **Must:** squash on landing and stretch on take-off (applied to the sprite scale for 2 frames). A soft puff of clay "dust" (snow later) on landing. Pickups bob gently, then pop with a little sparkle and a chime that rises in pitch as you gather a streak (`playbackRate`). The flinch has a 2-frame hold, a speech bubble with its pip and a small shake of the friend, not the screen. Snow falls in areas 3 and 4, in two parallax layers. Breath puffs in the cold. A fade between areas. Splash and poof as code particles. Gusts are streams of leaves or snow drawn in code.
- **Must:** stop-motion feel: sprites step on twos (12 fps; slow loops lower, below), and runs and walks step by distance (at most 24 frames a second at full speed). The camera and movement stay smooth. Props are stills and never boil.
- **Should:** footprints in the snow that fade (areas 3 and 4). The balloon's string sways. Owl's feathers on each flap. Rabbit's snow spray when digging. Tigger's "boing" squash. Eeyore's little plonk of snow when he plants. The Heffalump's breath is a little cloud. A gentle screen-glow sparkle at the Pole.
- **Nice:** leaves blow in area 1. A robin redbreast hops away as you pass. Piglet's ears twitch when a creature is near. Bees leave a faint dotted path.

## Art direction

- **Style:** a stop-motion claymation miniature set in winter. Plasticine characters with thumb marks, soft and matte, on a tabletop forest with painted backdrops, lit like a warm storybook. It's like a 1970s British stop-motion children's programme, with E. H. Shepard's gentle shapes. The words are "claymation-style", never "handmade" or "made of clay".
- **Style anchor:** the **Pooh concept picture** (`game/assets/style-anchor.png`) for concept pictures. For painted backgrounds, Pooh is sculpted and rendered first; bg-1 is painted, the clay Pooh sprite is composited over it as a **test frame**, and once that is approved it's the reference for every other background, mid layer and ground strip, so paint and clay match. Every background prompt says "no characters, no animals, no people".
- **Concept pictures** exist for the six friends, Christopher Robin, the Woozle, the Heffalump and the bee (bare, no Disney marks). The props share four concept sheets. Each new concept is checked against the avoid-list before sculpting. **Two concepts are off the text, and the models follow the text there:** Pooh's concept is a saturated orange-gold (about `#CD7F25`) with a short muzzle on a pale patch; his clay is a muted tawny honey with a longer snout in the same clay. Tigger's concept has a pale muzzle patch, a grin and round ears; his clay has a ginger muzzle with no pale patch, a longer jaw, a closed small smile and small pointed ears. The sculptors have these notes; the pictures aren't remade.
- **Palette** (soft, warm clay): Pooh tawny honey `#C49A5E`, piglet pink `#E9B7A8`, donkey grey `#8C8A86`, owl tawny `#A8703A` with a speckled cream front, rabbit grey-brown `#8E7F6E` with a cream tummy, tigger ginger `#D08A3A` with chocolate stripes `#5A3A22`, Woozle lilac-grey `#A698B4`, Heffalump heather-plum `#8E6A8E`, Forest green `#5F7A4A`, snow `#F3EFE6`, sky cream `#EDE3CF`, ribbon red `#B5483B`. The UI uses cream paper `#F5ECD8`, ink `#3A2E25` and a red accent `#B5483B`.
- **Present colourways** (wrapping paper; ribbons red, or gold for 20 of 20), each far from its friend's body, from snow and cream, and from the others: Pooh balloon blue `#6E8FB0`, Piglet holly green `#5E8A5A`, Eeyore saffron `#D2A93A`, Owl deep teal `#3F6E73`, Rabbit carrot orange `#D07A3A`, Tigger plum `#7A5A8E` with cream stripes. The gold ribbon is a pale gold `#F0D27A` with a thin brown edge and the rosette on top, so it reads on Eeyore's saffron too.
- **Fonts** (SIL Open Font License, bundled in `game/fonts/` with their licence files): **IM Fell English** for the logo, area cards, story headings and *The End* (an old book face, nothing like Disney's rounded Pooh lettering), and **Patrick Hand** for menus, labels, the HUD, prompts, speech bubbles, story text, and for Christopher Robin's and Owl's hand-printed capitals on signs and the letter. All signs (MR SANDERS, the area signposts, the North Pole sign "NORTH POLE / DISCOVERED BY POOH / POOH FOUND IT", "HUNNY" on the gift pot and the HUD icon, Owl's "A HAPY CRISMUS") are blank in the art, with the words drawn in code from a sign-face rectangle per asset (in `sprite-meta.js`), slightly rotated, in ink `#3A2E25`.
- **Camera:** side view. Logical resolution 960x540, scaled to fit with letterbox, and the canvas backing multiplied by `devicePixelRatio` (capped at 2). Horizontally it leads in the facing direction (the friend at about 40% across), eased, and stops at the level's ends. Vertically it follows the friend's **last footing** (the top of the last thing they stood on), eased, placing it at **about 70% of the view's height on desktop and controller** and **about 58% on touch** (it eases between the two over 1 s when the input changes). A **120 px vertical dead zone** above the footing keeps ordinary jumps from moving it; above that (flaps, floats, springs) it eases up so the friend's head stays at least 80 px below the top edge. Standing on a high route makes that route the footing, so high routes stay on screen. Below the footing it follows a fall down to the pit or the water.
- **Parallax:** far backdrops at **0.12** horizontally and vertically (drawn 600 logical px tall, about 1,800 px wide: they cover 960 + 0.12 × 6,040 = 1,685 px for a 7,000 px area, with 60 px of headroom for the camera's rise, which is clamped to it); mid layers at 0.5, tiling; ground strips at 1.0, tiling.
- **Scale:** one `pixelsPerMeter` of 314 for the whole cast (clay heights in metres → height on screen): Pooh 0.35 m (110 px), Piglet 0.22 m (69 px), Eeyore 0.38 m (119 px), Owl 0.30 m (94 px), Rabbit 0.37 m (116 px), Tigger 0.38 m (119 px), Christopher Robin 0.62 m (195 px), Woozle 0.22 m (69 px), Heffalump 0.75 m (235 px), **bee 0.12 m (38 px)**, a storybook bee bigger than life. Props have their own on-screen sizes in the asset list.
- **Light and grade:** every play sprite is rendered once with claygen's neutral `studio` light, `--angle side --dirs 1 --no-shadow`. The mood comes in code: a per-area colour grade (a multiply/overlay tint at 10 to 15%: warm for areas 1 and 4, cool frost for area 2, grey-blue for area 3, cool dusk for the ending), using the same colour words in each background's prompt. Shadows are soft ellipses on the ground below. **Snow on props is real geometry**, not grade: areas 3 and 4 (and the end signposts there) use the snowy prop variants.
- **Lens** (drawn in code over everything in play): a soft vignette, low grain (about 0.015, changing on the stop-motion step), and a slight haze on the far background layers.
- **Painted layers** (imagegen2, with the approved test frame as reference and a shared prompt core: "stop-motion claymation miniature set, plasticine, soft studio light, shallow depth of field, no characters, no animals, no people, no text, ..."). Tiling layers (mid and ground strips) are made seamless: offset by half their width with Pillow, the seam repainted or feathered, and checked three copies side by side. Each ground strip's **end caps** are cut from the strip itself with Pillow (a rounded edge mask and a darkened side face), so a gap's edge is the same paint as its ground.
- **Faithful to 1926, clear of Disney:** Pooh a bare 1920s mohair-style teddy in muted tawny honey (not yellow), longish muzzle, small wide-set bead eyes, round ears, jointed limbs; Piglet tiny, bare and pale pink; Eeyore shaggy grey with a darker mane, sagging neck, a tufted tail with a visible nail, and no bow; Owl a solemn tawny owl (the stump in his concept isn't part of the model); Rabbit a grey-brown wild rabbit with a cream tummy, never yellow; Tigger a lanky stripy toy tiger with a long tail, ginger with brown stripes and a cream tummy, his muzzle ginger with no pale patch, and a long jaw; Christopher Robin with a bob of brown hair, an oatmeal smock, brown shorts, green wellingtons and an oatmeal muffler (the long red muffler is the ending's surprise).
- **Our Woozle:** a round, woolly creature the size of Piglet, like a walking tea cosy of lilac-grey knitted wool, with a long thin tapering snout, sleepy half-closed bead eyes, four tiny dark feet and a long thin tail curled like a question mark. It walks to and fro, looking at its own footprints.
- **Our Heffalump:** large and pear-shaped, in soft heather-plum clay with a pale lavender tummy, a tuft of moss-green leafy hair on top, two round leaf-shaped ears that stick out sideways, a short curly snout that ends in a little trumpet bell, tiny stubby legs, and big, sleepy, kind eyes. Somewhere between a teapot and a haystack, and not an elephant.

## Audio direction

- **Music** (ElevenLabs, instrumental, a small chamber ensemble with music box, celesta, clarinet, bassoon, pizzicato strings and soft glockenspiel; gentle and English-pastoral). ElevenLabs music has no loop option, so every track is **made loop-ready**: prompted with "no intro, no ending, steady tempo throughout", 90 to 120 s long; then with ffmpeg a loop region is cut on bar boundaries (dropping about the first 4 s and the last 8 s), the seam is checked, and a 1.5 s crossfade is baked in at the loop point. Areas crossfade into each other:
  - Title and Choose a Friend: a music-box waltz, cosy
  - Hundred Acre Wood: a light clarinet-and-bassoon stroll
  - The Frosty Pines: pizzicato strings with a sleepy tuba for the Heffalump
  - Larch Spinney: celesta and soft strings, with a mysterious-but-funny tiptoe for the Woozles
  - The Stream: warmer, building, with a hint of sleigh bells
  - The Pole and the ending: a full, warm carol-like theme (one piece, about 90 s)
- **Ambience** (quiet loops under the music, made with audiogen's native `--loop`, up to 30 s each): amb-wood (birds, leaves) for area 1, amb-snow (soft wind) for areas 2 to 4 and the ending, amb-stream (a brook) by distance in area 4. A gust plays amb-snow (amb-wood in area 1) louder, by distance.
- **Effects** (short, soft, never harsh; the looping ones, bee buzz, Owl glide and Heffalump snore, made with `--loop`): jump (a soft "pff" per friend size: light, medium, heavy), land (a snow crunch or leaf thump), footsteps in snow (quiet), honey pot pickup (a wooden "tock" + chime), haycorn (a soft click + chime), thistle (a rustle + chime; also used, quieter, walking through thistle patches), letter (a paper flutter + chime), carrot (a crisp crunch + chime), malt jar (a glass clink + chime), balloon pop-up (a soft squeak), balloon away (a soft squeak down when Pooh lets go), Owl flap (a wing whoosh), Owl glide (a soft air loop), Rabbit dig (a snow burst), Tigger bounce (a springy boing; played lower for a spring off a creature), Piglet's second hop (a tiny squeak), Eeyore's plonk (a hoof plonk), ice slip (a skid), flinch (a soft "bonk"), speech-bubble pips (three soft woodwind notes, bassoon, clarinet and recorder, pitched per friend), bee buzz (a looped hum, by distance), Woozle (small curious hoots) and Woozle "Oh!", Heffalump snore (looped, by distance), Heffalump sleepy mumble, Heffalump "Oh!" (a low soft trumpet), splash, pit poof, stepping stone bob (a soft plop), snow clump falling, area card (a page swish, shared with the story's page turn), signpost tally flourish (the pickup chime rising), present found (a 4 to 6 s swell that leads into the Pole theme), gold ribbon (a small bell), door (a gentle wooden creak), paper tearing, lid pop, gift rising (a rising twinkle), muffler reveal (a warm harp glissando), menu move and choose (soft wooden taps). About 46 in all.

## Asset list

**Play sprites:** every claygen sprite for play is `--angle side --dirs 1 --no-shadow --light studio`. `--size` is the frame height, not the character's, so each puppet's size is set from a test strip: pick the size that makes `heightPx` about 2 × its on-screen height (the most it is ever drawn, at 1080p); the Heffalump is limited by strip width instead (heightPx 308). claygen makes one frame box over every clip in a render, so a pose much wider than the rest can be rendered in its own `sprites --clips <name> --out <other dir>` run, with its own frame and `heightPx`.

**Presentation sprites (three-quarter):** a second, free render of the presentation clips only, `--dirs 8 --clips <list> --out .gamegen/candidates/sprites-3q/`, keeping only the `*-front-right.png` strips (mirrored in code for front-left), each with its own JSON. Clips: every friend's `idle` and `cheer`; every hold variant's `idle` and `give`; Christopher Robin's `idle`, `open`, `cheer` and `wave`; `robin-hold`'s `idle` and `give`. They're used for the title, Choose a Friend, the story pictures and the ending (walks in the ending stay side-view).

**Frame budgets (as rendered):**
- `idle` and hold `idle`: 8 frames at 4 fps (a 2 s breath).
- `run` (every friend): 8 frames, stepped by distance, one cycle per **stride of about 1.2 to 1.5 × height**, measured on a test page and stored in `sprite-meta.js`. Owl has no run: his `walk` is an 8-frame hop-waddle with a stride of about 0.7 × height (about 66 px). The rate is `speed × frames / stride`, at most 24 a second: Pooh about 12, Piglet about 19 (23 scampering, with his stride at 1.5 × height), Eeyore about 10, Owl about 19, Rabbit about 17, Tigger about 12.
- `walk` (12 frames, Pooh, Piglet, Eeyore, Christopher Robin and the hold variants): stepped by distance with its own measured stride; used below 45% of top speed (Owl, Rabbit and Tigger use their walk or run at every speed), for Eeyore's planted plod (about 86 px stride: about 17 a second at 120 px/s) and for walking in the ending.
- `jump` 4, `fall` 4 at 6 fps, `flinch` 6, `cheer` 10 to 12 at 12 fps; knack clips 2 to 6 (below); `lift` and `give` 8 at 12 fps.
- Creatures play by time and move at the speed that matches their stride: Woozle `walk` 8 at 12 fps, `sniff` 6 at 6 fps, `oh` 6; Heffalump `walk` 8 at 8 fps (40 px/s), `sleep` 6 at 3 fps (a 2 s breath), `sit` 4 at 3 fps, `oh` 6; bee `fly` 4 at 12 fps.
- Slow loops set their `fps` in the model file. **Strips:** every strip is under 4096 px wide as rendered; a Pillow step would repack any strip over that into a grid and record `cols` and `rows` beside claygen's JSON, which `sprites.js` reads.

**Held things** are baked into variant models (no attach points or parameters exist in claygen's sprites): each `<friend>-hold.model.js` imports that friend's body from `cast/<friend>-body.js` and the shared `present.js` helper, with the present in that friend's colourway. Eeyore carries his on his back. **Owl's hold variant hovers** (`meta.floats`): a slow hover-flap with the present in his talons, in every hold clip, drawn a little above the ground.

**Sprite metadata:** `tools/sprite-meta.py` (Pillow) reads every strip and JSON and writes a committed **`game/src/data/sprite-meta.js`** (an ES module): each prop's visible box (top edge, left and width relative to the anchor, in logical px), the sleeping Heffalump's height field (every 8 logical px, per frame), each run and walk stride (from `tools/strides.json`, filled in from the test page), each character's chest point on the three-quarter idle, sign-face rectangles, and the balloon's hand offset on the float clip. `level.js`, `sprites.js` and `tools/solve.mjs` all import it, so the browser and the Node solver use the same numbers. The solver refuses to run if any strip is newer than `sprite-meta.js`.

### Puppets

| ID | What it is | Height (m) | On screen (px) | `--size` (heightPx) | Animation (clip names) | Priority |
|---|---|---|---|---|---|---|
| pooh | Pooh | 0.35 | 110 | 300 (242, done) | idle, run, walk, jump, fall, flinch, cheer, float (arms up holding the string) | must |
| piglet | Piglet | 0.22 | 69 | 200 (161, done) | idle, run, walk, jump, fall, flinch, cheer, hop2 | must |
| eeyore | Eeyore (tail on a nail) | 0.38 | 119 | 288 (245, done) | idle, run, walk (the plod), jump, fall, flinch, cheer, plant (braced) | must |
| owl | Owl | 0.30 | 94 | 252 (198, done) | idle, walk (hop-waddle), jump, fall, flinch, cheer, flap, glide | must |
| rabbit | Rabbit | 0.37 | 116 | about 290 (≥ 232) | idle, run, jump, fall, flinch, cheer, dive | must |
| tigger | Tigger | 0.38 | 119 | about 300 (≥ 240) | idle, run, jump, fall, flinch, cheer, bounce | must |
| robin | Christopher Robin | 0.62 | 195 | about 480 (≥ 390) | idle, walk, open (a kneel, hands at ground level), cheer, wave | must |
| woozle | Woozle (our own) | 0.22 | 69 | 200 (169, done) | walk, sniff, oh | must |
| heffalump | Heffalump (our own) | 0.75 | 235 | 372 (308, done; frames 420x372) | sleep, walk, sit, oh | must |
| bee | Bee | 0.12 | 38 | 96 | fly | must |
| \<friend\>-hold (6) | Each friend with their present (Eeyore on his back, Owl hovering with it in his talons) | as the friend | as the friend | as the friend | lift, idle, walk, give | must |
| robin-hold | Christopher Robin carrying the big parcel | 0.62 | 195 | as robin | idle, walk, give | must |

### Clay props

`--height` is the on-screen height ÷ 314; `--size` is about 2 × the on-screen height (the frame height, so a little more than the prop). Platform tops come from `sprite-meta.js`. Snowy variants are remakes of the same files with a shared `snowcap.js` helper (a lumpy snow skin pressed on the top), used in areas 3 and 4.

| ID | What it is | On screen (visible h × w, px) | Height (m) | `--size` | Animation | Priority |
|---|---|---|---|---|---|---|
| present-\<friend\> (6) | Present box with ribbon in each colourway, from `present.js` | 48 × 52 | 0.15 | 120 | open (lid lifts; frame 0 closed) | must |
| big-parcel | Christopher Robin's parcel for everybody | 94 × 110 | 0.30 | 200 | open | must |
| rosette | Gold ribbon rosette, on a held present at a fixed offset per friend | 16 × 16 | 0.05 | 48 | still | should |
| items (6) | Honey pot (blank label), haycorn, thistle, letter, carrot, malt jar | pickups 36 tall; gift versions drawn at 72 | 0.115 | 80 (pickup), 160 (gift render) | still | must |
| balloon | Pooh's blue balloon with string | 90 × 40 | 0.29 | 180 | still | must |
| pole | The North Pole in a snowbank with a blank sign | 204 × 120 | 0.65 | 400 | still | must |
| log-short, log-long (+ snowy) | Fallen log platforms (log-long is also the log bridge) | 50 × 160; 50 × 300 | 0.16 | 120 | still | must |
| stump (+ snowy) | Tree stump platform, top within the 85 px step | 80 × 110 | 0.255 | 180 | still | must |
| branch-short, branch-long (+ snowy) | Pine and larch branch platforms | 24 × 160; 24 × 280 | 0.076 | 64 | still | must |
| stone | Stepping stone | 40 × 150 | 0.13 | 100 | still | must |
| drift | Snowdrift | 70 × 200 | 0.22 | 160 | still | must |
| burrow | Root arch over a burrow, 75 px opening | 130 × 220 | 0.41 | 280 | still | must |
| honey-tree | Honey tree trunk with the bees' hive (runs off the top of the view) | 420 × 160 | 1.34 | 640 | still | must |
| snow-clump | Clump of snow on a branch (falls; shadow in code) | 30 × 60 | 0.10 | 64 | still | must |
| thistle-patch | Patch of thistles on the ground | 40 × 120 | 0.13 | 96 | still | must |
| mound | Little snowy mound for the select screen | 30 × 120 | 0.10 | 64 | still | must |
| signpost (+ snowy) | Wooden signpost with a blank face | 140 × 90 | 0.45 | 280 | still | should |
| muffler-ends | The long red muffler's two fringed ends | 50 × 40 | 0.16 | 120 | still | should |
| redbreast | A robin redbreast that hops away | 24 × 28 | 0.076 | 64 | hop | nice |

### Painted and other assets

imagegen2 needs both edges a multiple of 16, a ratio of at most 3:1 and 655,360 to 8,294,400 pixels, so each picture has a "generate at" and a "ship at" size (crops and downscales with Pillow).

| ID | What it is | Tool | Generate at | Ship at | Transparent | Priority |
|---|---|---|---|---|---|---|
| C-* (10, done) | Concept pictures: pooh (style anchor), piglet, eeyore, owl, rabbit-v2, tigger, robin, woozle, heffalump, bee | imagegen2 | 1024² | 1024² | no | must (made) |
| C-sheet-a..d (4) | Prop concept sheets: (a) the six items, balloon, gold rosette; (b) log, stump, branch, blank signpost, blank pole sign, honey tree with hive, root arch; (c) stone, drift, snow clump, thistle patch, mound, muffler ends, robin redbreast; (d) present and big parcel | imagegen2 | 1024² | 1024² | no | must |
| bg-1..4 | Painted far backdrop per area (sky and distant trees), character-free | imagegen2 | 3072x1024 | 3072x1024 (drawn 600 tall) | no | must |
| bg-end | Dusk clearing by Christopher Robin's door (one screen) | imagegen2 | 2048x1152 | 1920x1080 | no | must |
| bg-select | Snowy clearing for Choose a Friend | imagegen2 | 2048x1152 | 1920x1080 | no | must |
| title-bg | Title diorama backdrop, character-free | imagegen2 | 2048x1152 | 1920x1080 | no | must |
| mid-1..4 | Mid-layer trees per area, seamless tiling | imagegen2 + Pillow | 2048x768 | 2048x768 | yes | must |
| ground-1..4 | Ground strip per area (grass, frost, snow, snowy bank), seamless tiling | imagegen2 + Pillow | 1536x512 | 1536x512 (drawn half size) | top edge yes | must |
| endcap-1..4 | A ground end cap per strip, cut from that strip (flipped for the other side) | Pillow | – | about 128x512 | yes | must |
| pit-wall | Heffalump Trap pit wall, matching ground-2, tiling down | imagegen2 + Pillow | 1024x1536 | 512x768 | yes | must |
| house | Pooh's tree-house door with a blank sign board (start of area 1) | imagegen2 | 1024x1024 | about 600x700 (trimmed) | yes | should |
| robin-door | Christopher Robin's door in a tree, with lamp (ending) | imagegen2 | 1024x1024 | about 800x800 (trimmed) | yes | should |
| story-1..3 | Story pictures: crops of house, bg-1 and bg-4 with three-quarter sprites placed in them | code (Pillow) | – | 768x512 | no | should |
| water, ice | Stream water band (stepped at 12 fps) and ice sheen | code | – | – | – | must |
| logo, all lettering | Title, cards, signs, labels | code (bundled fonts) | – | – | – | must |
| paper | Cream paper texture for cards | code | – | – | – | must |
| muffler band | Knitted red curve through the chest points (ending) | code | – | – | – | must |
| lens | Vignette, grain, far haze, per-area grade, lamplight glow | code | – | – | – | must |
| icons | Favicon, app icons (192, 512, maskable): Pooh's three-quarter hold-idle frame on a cream disc | Pillow | – | PNG | – | must |
| social | Social card 1200x630 and GitHub preview 1280x640 | screenshot of the title | – | JPG/PNG | – | must |
| snow, gusts, puffs, sparkles, splash, poof, shadows, bubbles, touch buttons | Particles and UI | code | – | – | – | must |
| music ×6 | Title, four areas, Pole/ending, loop-ready (above) | audiogen + ffmpeg | 90-120 s | cut loops | – | must (area ones: should) |
| ambience ×3 | amb-wood, amb-snow, amb-stream (`--loop`) | audiogen | ≤ 30 s | loops | – | should |
| sfx ×~46 | As in the audio direction (looping ones with `--loop`) | audiogen | – | MP3 | – | must |
| mock ×3 | Design-page mocks: title, a level, the ending, composited from the real painted backgrounds with the clay sprites made so far and code-drawn HUD and lettering; no character paintings | imagegen2 backgrounds + code | 1536x1024 | 1536x1024 | no | must (for the design page) |

Count: 17 puppets (10 characters, 7 hold variants) and 37 clay props (6 presents, big parcel, rosette, 6 items, balloon, pole, 2 logs, stump, 2 branches, stone, drift, burrow, honey tree, snow clump, thistle patch, mound, signpost, muffler ends, redbreast, and 6 snowy variants: 2 logs, stump, 2 branches, signpost). A three-quarter presentation render of 17 puppets' presentation clips. 14 concept pictures in all (10 made, 4 sheets to make). 18 painted pictures (7 backdrops, 4 mid, 4 ground, pit wall, house, robin door) and 4 end caps cut from the ground strips.

## Tech plan

- **Files:** `game/index.html`, `game/src/` ES modules: `main.js` (boot, loop, screens), `input.js` (keys, touch, gamepad → actions), `audio.js` (Web Audio, music, ambience and effects, by distance), `sprites.js` (loads the claygen sprite JSONs, strips and grids, and plays clips on the stop clock), `friends.js` (the six move sets), `level.js` (collision, platforms, the Heffalump height field, gusts, ice, thistles, hazards, pickups, respawn markers, landing assist), `camera.js` (footing, dead zone, lead, the 70% / 58% framing), `levels/area1..4.js` (data: main path, six knack routes, six pickup sets, respawn markers, waypoint routes), `creatures.js` (bees, Woozles, both Heffalumps, snow clumps), `data/sprite-meta.js` (generated by `tools/sprite-meta.py`, committed), `lens.js` (grade, vignette, grain, haze), `screens/*.js` (title, story, select, pause, settings, how to play, credits, present, tally, ending), `save.js`, `debug.js` (the `__game` hook). `friends.js`, `level.js`, `creatures.js`, `camera.js`, the level data and `sprite-meta.js` use no DOM and no audio, so they run in Node for the solver. `game/fonts/` holds the two OFL fonts and their licences. `game/vendor/` holds gh-feedback, report.js, other-devices.js, `pwa.js` and `sw.js`. `tools/` holds `sprite-meta.py`, `strides.json` and `solve.mjs`.
- **Loop:** `requestAnimationFrame` with a fixed 60 Hz update and an accumulator; frame gaps clamped to 0.25 s. A stop clock steps every sprite's frame at its clip's fps (12 by default; slow loops 3 to 6); runs and walks step by distance; movement and the camera stay smooth.
- **Physics:** axis-aligned boxes (the hitbox table) against solid rectangles, one-way platforms (logs, stumps, branches, stones) and the sleeping Heffalump's height field, with slopes left out. Creatures are overlap-only. Knockback is clamped to the current support. Gust zones add a steady push to any friend but a planted Eeyore. The landing assist nudges a near-miss onto stones and narrow ledges. Runs and walks step by distance (one cycle per stride from `sprite-meta.js`, at most 24 frames a second).
- **Sprites:** strips from `claygen sprites`, each with claygen's JSON (frame, anchor, height, heightPx, and per clip frames, fps, loop, files) plus our `cols`/`rows` for any repacked grid. Drawn at `scale = height × 314 / heightPx`, anchored at the feet and flipped about the anchor for left. Platforms line up by their visible top edge, and ground pieces tile by their visible width (both from `sprite-meta.js`).
- **Loading per run:** first the fonts, title backdrop, the six three-quarter idle and hold-idle strips, and Pooh's run; then the select backdrop. Choosing a friend loads that friend's side strips, area 1 and its creatures, and loads each next area while the current one plays; strips not needed are dropped after the run. The ending loads the six hold variants (side walk; three-quarter idle and give), the six friends' three-quarter idle and cheer, Christopher Robin and `robin-hold`, the presents, the big parcel and the muffler ends. Decoded sprite memory stays under about 80 MB at any time.
- **Scaling:** a fixed 960x540 logical canvas, letterboxed, `position: fixed`, safe-area insets for the HUD and touch buttons (touch buttons sized in CSS px).
- **Audio:** an `AudioContext` created on the first input; music `AudioBuffer`s loop at their baked loop points and crossfade between areas; ambience under it; effects overlap; creature sounds, gusts and the stream by distance; separate music and sound mutes in `localStorage`; M toggles both.
- **Saving:** `localStorage['expotition-v1']`, versioned, wrapped in try/catch.
- **Install and offline:** manifest (landscape, fullscreen), `sw.js` and `pwa.js` from gamegen's templates, slug `expotition`.
- **Feedback:** `vendor/report.js` and `gh-feedback.js`, with `repo` filled in when published; the pause menu and Settings show "Report a bug" when `gameReport.shown()`.
- **Other devices:** platform is both, so no notice is needed.
- **Debug hook** `window.__game`: `state()` (screen, friend, area, x, y, grounded, footing, planted/floating/gliding, in a gust, area count, bumps this area, best counts, stars, presents, input, controller id), `frames()` (the screen-change log), `levels()` (the four areas), `go(screen | {friend, area, x})` and `goToLevel(n)`, `audioState()` (context state, mutes, music and ambience playing), `buttons()` (what's pressable on canvas menus), `setSave(obj)` (seed saves: 0 to 6 presents, gold ribbons, per-area bests and stars for "Go to", "Carry on", the ending), `replay(solution)`, `setFriend()`, `step(n)` for frozen stepping, and `quiet` (no particles, no grain) for comparing screenshots. Levels are deterministic (creatures on fixed timers, particles seeded). A headless solver (`tools/solve.mjs`) runs the real update code in Node to prove each area for each friend with all their items, guided by hand-written waypoint routes per pickup set, and records solutions.

## Cut list

In order:
1. The nice-to-have juice (the redbreast, blowing leaves, bee trails).
2. Music for the individual areas: fall back to two tracks (the title theme for areas 1 and 2, the snowy theme for 3 and 4).
3. Ambience down to one bed (amb-snow), then none (gusts then use particles only).
4. The story pictures (keep the text pages, with a code-drawn border).
5. The signpost model (drawn in code instead) and the gold rosette model (a code-drawn bow).
6. The muffler ends model (code-drawn fringe instead).
7. The snowy branch and signpost variants (keep the snowy logs and stump).
8. The gold-ribbon extra ending lines (keep the ribbon and the bigger gift).

Never cut: the six friends and their knacks, one knack route per friend per area, the four areas, bees, the Woozles, both Heffalumps, the presents and the hold variants (and `robin-hold`), the select screen with held presents, the three-quarter presentation sprites, the per-area counts with "Go to" and "Look again", or the ending.

## Effort and cost estimate

A forecast, not a promise.

- **Effort:** 10 clay characters (about 15 minutes each of sculpting rounds; six done), 7 hold variants (about 8 minutes each, reusing the body helpers) and 37 small clay props (5 to 10 minutes each; the six snowy ones about 5), then sprite rendering, the three-quarter presentation pass, `sprite-meta.py`, stride measurement on a test page, and a test strip per puppet. The sculpting runs as several helpers in parallel. Four areas of level data at 6,500 to 7,000 px each, each with a main path, six knack routes, six pickup sets, respawn markers and waypoint routes. About 11 screens, the ending sequence, and controller, touch and keyboard input. The riskiest parts are six movement sets that all feel good on shared levels with a route each (the solver proves each one), the run cycles stepping by distance, the Heffalump height field, and sprite memory on a phone (handled by per-run loading).
- **Cost** (out of $25; rates from ASSETS.md):
  - Concept pictures: $0.55 spent (10 made), plus 4 prop sheets with retries: about $0.60
  - Backdrops (four at 3072x1024), title, select, ending, mid layers, ground strips, pit wall, house and door (18), with retries and seam repaints: about $4.50 to 6
  - Design mock pictures: made from those backgrounds and sprites, about $0.50 extra (up to $5 allowed)
  - Icons, end caps and story pictures: Pillow, $0
  - Music (6 tracks, about 10 minutes before cutting, with a retry or two): about $3 to 3.50
  - Ambience (3 loops) and effects (about 46, with retries): about $6.50 to 7.50
  - claygen: free
  - **Total:** about $15.50 to 18.50

## Definition of done

- [ ] Starts with no errors at desktop (1280x720, 1920x1080) and phone landscape (844x390, 667x375) sizes.
- [ ] Every area can be completed by every one of the six friends (solver plus real-input play), and every friend can collect all 20 of their things, using their knack routes.
- [ ] The main path is finished by every friend without any knack; every gap, step and window fits the reference mover (Piglet's height, Eeyore's reach, Owl's ground speed), measured with the hitbox table; burrows admit Piglet and no one else.
- [ ] Every stone run and narrow landing is chained holding Right and jumping on every landing, from 3 take-off points, with Tigger's and Rabbit's full held jumps (including coyote take-offs) and Tigger's quick re-presses, and none overshoots into water or a pit; Tigger never bounces from a stone or a bank.
- [ ] A plain held jump never triggers a knack for any friend (Eeyore plants only from a second press in the air; Rabbit dives only while running into a drift).
- [ ] No unplanted friend can pass any plodding line (bump grace included), and a planted Eeyore always can.
- [ ] Each friend's knack route leaves and rejoins the main path, and any friend who reaches part of another's route can get back.
- [ ] Falling from every stone, the log bridge, the sleeping Heffalump and every knack route puts the friend standing on a still respawn marker behind the fall, with grace; no fall loop. Walking off the Trap's near edge lands on the Heffalump.
- [ ] No bump ever moves a friend off their support; no creature blocks anyone; thistle and ice patches are never within 200 px before a gap, a step, a window or an edge with water beyond.
- [ ] The awake Heffalump is passed by Owl both by waiting for it to sit and by bumping it; nothing can block the way.
- [ ] At 667x375 and 844x390 (with safe-area insets), no landing target is ever under a touch button; on desktop the ground sits at about 70%; high routes keep the friend on screen.
- [ ] Every friend's run steps at most 24 frames a second at full speed with feet that don't visibly skate.
- [ ] `sprite-meta.js` is up to date with every strip (the solver checks), and the solver and the game use it for platform tops and the Heffalump's back.
- [ ] Every run ends at the Pole with the present, and the select screen shows that friend holding it (with a gold ribbon at 20 of 20); each held present stands out from its friend at 667x375.
- [ ] "Go to <area>", "Look again" and "Not a single bump!" work and are saved per area; the select label shows each area's count.
- [ ] After the sixth present the ending plays through to *The End*: Christopher Robin kneels to open each present where it was set down, brings out the big parcel, and the muffler curve passes through every chest; the gold-ribbon lines play where earned, and it can be watched again.
- [ ] Bumps only ever flinch and never take items; there's no lose state and no way to get stuck ("No soft-locks" in review-roles.md).
- [ ] Every control works with keyboard, touch and a controller (PS5 and Xbox names), and every menu can be used with the controller alone; the touch buttons never cover the walking surface or the friend at the start.
- [ ] Every screen looks finished at every targeted size, from the first load; all lettering is drawn in code in the bundled fonts; no text in menus, labels, the HUD or bubbles is under 24 logical px.
- [ ] Every sprite strip or grid is at most 4096 px wide; the slow loops breathe slowly; decoded sprite memory stays under about 80 MB.
- [ ] Painted layers and clay sprites match in light and colour (the approved test frame); tiling layers show no seams; backdrops never show an edge; areas 3 and 4 use the snowy props, and every gap edge uses its own ground's end cap.
- [ ] Music, ambience and sound play after the first input, music loops without an audible end and restart, and mute works.
- [ ] Progress (presents, best counts and stars per area, unfinished runs, settings) is saved and restored; `setSave` covers every state.
- [ ] "Report a bug" opens from the pause menu and Ctrl+Shift+F once a repo is set, and is hidden before publishing.
- [ ] Installs as an app and works offline.
- [ ] Nothing from Disney: the friends match the 1926 descriptions above, with no shirts, bows, Disney colours or Disney-like lettering (Pooh muted tawny with a long snout; Tigger with a ginger muzzle and no pale patch); the credits read "An idea by Rich Conlan" and carry no ElevenLabs line.

## Change, 2026-12-15: Kanga and Roo, and the end-of-area scenes

Requested: "It feels weird to leave out Kanga and Roo if they were in the covered books. There could play as one friend and there could be a key to hop Roo out of Kanga's pouch to get into small places or something." Then "include Kanga and Roo". And "I def like the short end-of-area scene for each friend you proposed." Everything not named here stays as it is.

Kanga and Roo come into the Forest in chapter 7 of *Winnie-the-Pooh* (1926), drawn by Shepard, and they're on the Expotition in chapter 8: Roo falls into the stream and Pooh fishes him out with a long pole, which is how the North Pole is found. They play as **one friend**: Kanga, with Roo in her pouch.

**Order everywhere** (title, select, How to Play, ending row, saves): Pooh, Piglet, Eeyore, Owl, Rabbit, **Kanga and Roo**, Tigger (the 1926 friends, then Tigger from 1928).

### Kanga and Roo: play

| | Kanga (Roo in her pouch) | Roo (out of the pouch) |
|---|---|---|
| Feel | Big, steady, motherly bounds | Small, eager, squeaky |
| Run speed | 220; in the air 270 (her run is a bounding hop cycle) | 240 |
| Jump height | 150 (about 200 px across, at 270 in the air) | 100 (about 140 px across) |
| Hitbox | 48 × 110 | 30 × 50 |
| Air control (`air`) | 1600 | 1800 |
| Bump line | "Gracious!" | "Oo!" |
| Pip | bassoon, rate 0.9 (low) | recorder, rate 1.4 (high) |

Kanga's hitbox is the new tallest (110), so the bee rule becomes **lowest point at least 155 px above the ground** (110 + 45). The two area 1 bees over the raised ground at x 3460 and 3580 move from y −250 to y −256 (their lowest point was 154 px above that ground); nothing else in the levels changes for the six friends.

**One body at a time.** Kanga is the friend `f`. While Roo is out he is a sub-body, `f.roo`, and he is the **active body**: he gets the input, the camera, the item pickups and the creatures. Kanga is frozen where she sat: no update, no bumps, nothing can push her.
- **Roo hops out:** a 0.4 s scripted arc (Roo's `hop-out` clip, Kanga's `idle` from `kanga-alone`). He lands at Kanga.x + facing × 40 if that spot is the same ground with nothing solid there, otherwise at her feet. Then Kanga plays `wait` and you move Roo.
- **Roo hops home:** a 0.6 s scripted arc into the pouch (`hop-in`), passing through anything in the way; input is ignored during it. Then control returns to Kanga and her sprite is `kanga` again.
- **Where Roo may hop out:** only where a respawn marker could stand. Kanga must be grounded on plain ground (a ground run, not a log, stump, nook roof, branch, stone, bridge or the Heffalump's back), not on ice or thistles, not in a gust, at least **150 px from any edge** of a pit or the stream, **at least 300 px across from any creature** (bees, Woozles, Heffalumps and snow clumps, measured along x only, so high bees and clumps count), at least **200 px before the signpost or the Pole**, and not flinching or diving. Because she only ever waits on still ground, nothing moves under her, so the platform carry never has to move a sitting Kanga.
- **Not here:** pressing the pouch button where Roo can't come out makes him peek over the pouch, squeak and duck back, and Kanga says "Not here, Roo dear." (at most once every 4 s).
- **The leash: 450 px.** Roo stops when he is 450 px across from Kanga, or when his feet are 200 px above hers. The first time he reaches it in each area, Kanga says "Not too far, Roo dear!" (a bubble over Kanga, who is on screen, see the camera rule) and a prompt under the HUD reads "Press {R} to call Roo home" for 3 s. After that the bubble comes at most once every 6 s.
- **The camera with Roo out:** while Roo is within 250 px of Kanga it follows Roo as usual (40% across, leading where he faces), which keeps Kanga on screen too. Past 250 px it frames the midpoint of the two, so each is at most 225 px from the middle of the 960 px view (both at least 255 px in from the edges). The horizontal ease (3.2 per second) blends the two modes. Vertically, the footing it follows is the lower of the two (Kanga's feet), and the usual head margin keeps Roo's head in view; the 200 px height leash keeps both inside the view. With both always on screen, no edge marker for Kanga is needed. The touch "ground ahead" check (play.js, the touch footing rule) uses the active body.
- **Falls:** if Roo drops into a pit or the stream, he splashes or poofs as usual (0.6 s), then pops straight back into the pouch with a squeak: never a respawn and never a lost item.
- **Creatures** update against the active body: a snow clump drops for Roo, a Heffalump sits for Roo, the sleeping Heffalump mumbles for Roo. Roo can be bumped (a flinch and "Oo!", like anyone); Kanga can't while she waits.
- **The signpost and the Pole:** only Kanga finishes. If Roo comes within 60 px of the signpost (or the Pole), he says "Look at me, I'm first!" and hops home on his own; then you walk Kanga the rest of the way. An area is finished only with Roo home.
- **No soft-locks:** the pouch button brings Roo home from anywhere, at any time he's out (on the ground or in the air, inside a nook or not), so he can never be stuck; Kanga only ever waits on wide, still ground, and her own moves are an ordinary friend's.

**Small places.** Each area has **Kanga's basket** (her waiting spot) with **two hollow logs, Roo's nooks**, one on each side of it, their open ends facing the basket. Only Kanga and Roo's run has the basket and the nooks (like each friend's own items), so the six friends' levels, routes and solutions don't change.
- **Nook format:** a solid of kind `nook`, 200 px long and 90 px tall: a roof 30 px thick (from 90 to 60 px above the ground) with a 20 px closed end wall below it, so the inside is **60 px high**, open at one end only. Roo (50) walks in; Kanga (110) can't, and hops onto the roof or over it (her jump is 150). Each sandwich inside sits 25 px above the ground and at least 50 px in from the opening, so Kanga can't reach it from outside (her pickup reach is 18 px beyond her box). Roo comes out the way he went in.
- **Placement rules:** flat ground, at least 150 px from an edge, no creature within 300 px across, no ice, thistle or gust under the basket, nothing Kanga has to land on above a nook, and no platform less than 70 px above a nook's roof. Roo's way from the basket to his sandwiches is flat in all four areas; in general Roo's line may have steps of at most 60 px and gaps of at most 70 px, never a step and a gap together. The builder may move a nook or the basket up to 100 px to clear the art, keeping these rules; the solver proves the result.
- **Burrows:** each area's 75 px burrow is passable by Roo but holds none of his sandwiches, so Roo isn't a lesser Piglet.
- **As built:** in Kanga and Roo's run a respawn marker under a nook gives way to the basket (wide, still ground between the nooks), so nobody is ever put back inside a hollow log. Area 2's right nook ends 60 px from the dip's edge (closer than the 150 px rule): it's closed at that end and opens away from the dip, towards the basket, so Roo never comes out towards it, and Kanga's basket is 310 px from the edge. `tools/kanga-test.mjs` checks the rules in every area.

**Gathers: sandwiches**, wrapped in paper and tied with string (the Expotition's Provisions). 5 per area, 20 in all: **3 in the nooks** (two in the left nook, one in the right) and **2 on Kanga's main path** at small detours. Item data gains a fourth field, `roo: 1`, on Roo's three.

**The present for Christopher Robin:** a pair of **mittens Kanga knitted**, red and cream to go with his muffler. Present card: "Kanga and Roo have found a present for Christopher Robin!" then "and 17 of 20 sandwiches, which Roo has been told are for later." (with none: "and a great deal of hopping."). In the ending, when the mittens come out Roo says "Look at me opening!"; with a gold ribbon, "Twenty sandwiches," said Roo, "and I only ate the crusts."

### Kanga and Roo: controls

A new action, **`pouch`**, used only by Kanga and Roo (the person asked for "a key", and Roo needs his own control because he and Kanga are two bodies):

| | Keyboard | Controller | Touch |
|---|---|---|---|
| Pouch (Roo out / Roo home) | ↓ or S | Button 2 in the standard mapping, the left face button: X on Xbox, □ on PlayStation, Y on Nintendo | A round pouch button, 72 CSS px |

- ↓ and S also still feed `down` for the menus; in play nothing else reads `down`, and Jump is Space, ↑, W or Z, so nothing collides. On a controller the d-pad and stick down are **not** the pouch (they feed `down` and would fire by accident while running).
- **Touch:** the pouch button sits up and to the left of Jump along the thumb's arc: its right edge 134 CSS px in from the right edge and its bottom 30 CSS px up (both plus the safe-area inset), so it never overlaps Jump (whose left edge is 122 px in). At 667x375 it covers logical x ≥ 664 and y ≥ 393, which is below anything the friend lands on (at most 50 px under the footing at 58%, so y ≤ 363) and at the arrows' height, so it keeps the Controls rule for buttons off the action. It shows only in Kanga and Roo's runs, is drawn at 40% opacity where Roo can't come out (a press there still gives the "not here" peek), and is hidden with the other touch buttons on the tally and during the end-of-area scene. Its icon is Roo's head.
- **`{R}` glyph,** drawn in code like `{J}`: the ↓ key cap on keyboard, the pad's own name for button 2 (□ drawn as a shape on PlayStation, X on Xbox, Y on Nintendo), and the pouch-button icon on touch.
- **Pressed in the air** (Kanga jumping): ignored, with a small squeak. **Pressed during a hop out or home:** ignored.
- **Teaching spot** (area 1, x 700): "Press {R} to let Roo hop out: he fits in small places! Press {R} again to call him home." The first time Kanga stands by the basket in each area with Roo home, she says "Roo could fit in those hollow logs, I expect."
- The Controls table gains a row for the pouch; the pause menu, menus and everything else are unchanged.
- **As built:** How to Play names the pouch control in words for the current device ("Down (or S)", "Square", "X", "Y", "The Roo button"), since its 20 px knack lines are plain text; its rows are 66 px apart (yy = 172 + row × 66, the last ending by about y 420) because two-line knacks at 60 px ran into the next name. A "not here" press gives a quick pouch wiggle (Kanga stretches a little and settles) with the squeak and the bubble, instead of a separate peek: Roo's head already shows over the pouch lip in Kanga's sprite, so a peek layer would draw him twice. "Look at me, I'm first!" rides with Roo on his hop home. The scene strip also rises by the phone's bottom safe-area inset where the canvas reaches under the home bar. In the seven-present ending the gifts are drawn at 0.85 of their size, so the gold-ribbon ones don't overlap their neighbours at 100 px spacing.

### Kanga and Roo: levels

Positions in px (ground top at 0; up is negative). Every basket is on a ground run, at least 300 px from the nearest edge and 400 px from the nearest creature.

| Area | Basket x | Left nook (opens right) | Right nook (opens left) | Roo's sandwiches | Main-path sandwiches |
|---|---|---|---|---|---|
| 1, the Wood | 6050 | 5800–6000 | 6100–6300 | (5850, −25), (5930, −25), (6250, −25) | (2550, −195) on Piglet's bank (up the root step); (4450, −210) over Eeyore's first branch (up from the stump, before the gust) |
| 2, the Frosty Pines | 1940 | 1690–1890 | 1990–2190 | (1740, −25), (1820, −25), (2140, −25) | (1480, −195) on the root bank; (4376, −175) over the stump |
| 3, the Larch Spinney | 2050 | 1800–2000 | 2100–2300 | (1850, −25), (1930, −25), (2250, −25) | (1420, −210) over the low branch above the larch step; (5146, −175) over the stump |
| 4, the Stream | 4950 | 4700–4900 | 5000–5200 | (4750, −25), (4830, −25), (5150, −25) | (750, −195) on the root bank; (4626, −175) over the stump |

- Every Roo sandwich is at most 210 px from the basket, well inside the 450 px leash. Areas 1 and 2 use `nook` and `basket`; areas 3 and 4 (snowy) use `nook-snowy` and `basket-snowy`.
- The platforms above the nooks are all 70 px or more above the roof and none is on Kanga's way (Owl's branches in area 1, the low branch at x 1900 in area 2, Eeyore's branches in area 4; Kanga on a roof stays below area 4's gust, whose bottom is at −215).
- Kanga's start, respawn markers and the rest of each level are as they are for everyone. **Area card subtitles** read naturally for two: each area gets a `subPlural`: "set out", "go very quietly", "meet some Woozles", "reach the North Pole" ("in which Kanga and Roo set out").

### Kanga and Roo: solver and tests

- **One macro table** (R, RJ, RT, RH, L, LJ, LH, N, NJ, NH, plus the new **P**, a pouch press with no movement) moves into `game/src/macros.js`, imported by `tools/solve.mjs`, `tools/verify.mjs` and the replay in `play.js`, so the three can't drift apart.
- `sim.js`: `step()` takes `pouchPressed` in the input, updates the world against the active body (`W.update(DT, active)`), updates only the active body, and handles the hop out, the hop home and Roo's falls. `finished(W, f)` is true only with Roo home and not hopping, and checks Kanga.
- `solve.mjs`: `snapF` deep-copies `f.roo` (and its bubble, fall state and hop); the search key adds whether Roo is out, the hop state and Kanga's x, and otherwise uses the active body's fields; the heuristic uses the active body's speed. Kanga's goals are her respawn markers and main-path sandwiches left to right as usual; at her basket the plan inserts: reach the basket (a mark goal), P, Roo to each of his three sandwiches (nearest first), P, then N until Roo is home. `--plain` forbids P and skips Roo's sandwiches.
- `verify.mjs` replays P; a run counts as finished only by the new `finished`.
- Tests added to the full-run check: plain and all routes for Kanga and Roo in all four areas, with every friend's existing routes re-verified (the area 1 bees moved 6 px). From inside each nook, at the leash in each direction and in mid-air, P brings Roo home within 0.7 s. Roo dropped into a pit and into the stream comes home with nothing lost. Roo walked to the signpost hops home by himself. Pressing P at each "not here" kind of place (a stone, the bridge, ice, a gust, by an edge, by each creature, on a nook roof) gives the peek and never lets him out.
- `S.state()` adds `rooOut`, `active` ('kanga' or 'roo'), `kangaX` and `kangaY`; `x` and `y` report the active body. It also reports `scene` (below).

### Screens and saves

`FRIENDS.kanga` has `name: 'Kanga and Roo'` and `plural: true`; every line with a verb picks its form from that ("has/have found", "is/are having a little rest", "which he/which Roo"). The places: the present card, the Choose a Friend menu ("Kanga and Roo have found a present. Off again?"), the pause menu ("Kanga and Roo are having a little rest.") and the area card. The tally reads "3 of 5 sandwiches" (`items: 'sandwiches'`, `itemOne: 'sandwich'`).

**Seven-friend layouts** (logical 960 × 540, the same at 667x375 and every other size):
- **Title:** xs = 100, 205, 310, 415, 590, 710, 830; ys = 500, 515, 505, 512, 505, 490, 500; the last three (Rabbit, Kanga, Tigger) face left. Kanga stands a step back (y 490, scale 0.97) and is drawn before Rabbit and Tigger, so her long tail tucks behind Tigger instead of across him.
- **Choose a Friend:** xs = 100 + i × 126 (100 to 856), friends and mounds at scale 0.85, buttons 116 wide at xs − 58, the focus ring 46 × 11. "Kanga and Roo" wraps to two lines ("Kanga / and Roo") under her mound. When the six others all have presents and Kanga doesn't, a paper note at the top reads "Kanga and Roo would like to come too".
- **How to Play:** still two columns, now four rows 60 px apart (yy = 180 + row × 60), sprites at scale 0.2, names at 24 px, knacks at 20 px, at most two lines (the last row ends by y 404, clear of the line at 436). Kanga and Roo: "{R}: Roo hops out and fits in small places. {R} again: home."
- **Ending row (seven):** x = 56 + k × 100 (56 to 656), staggered two deep: even k in front at y 505, odd k behind at y 482 and drawn first; presents at x + 36, y + 16. The rightmost present ends near x 720, clear of Christopher Robin's parcel (766) and Christopher Robin (820). The muffler's chest heights gain `kanga: 92`, above Roo's head in the pouch. A six-present ending (see saves) uses the old row (70 + k × 116) with the six.
- **Story, page 2:** the puppets are Pooh, Piglet, Rabbit and Kanga at x 290, 430, 570 and 710 (the last facing left), and the text gains a last sentence: "And Kanga said Roo could come too, if he was good." (three lines, ending by y 424).
- The loading screen's friend list, the ending's loads, `GIFT` (`kanga: 'mittens'`) and every `ORDER` loop take the seventh friend.

**Saves.** The key stays `expotition-v1`; the version goes to 2, and `loadSave` accepts versions 1 and 2 (a version 1 save is migrated, never wiped).
- `friends.kanga` is added with nothing done; the other six keep everything.
- `endingSeen` becomes **`endingSeenCount`** (0, 6 or 7: how many presents the last ending seen had). Migration: an old `endingSeen: true`, or all six old presents, becomes 6.
- **"Open the Presents"** shows when all seven have presents, or when `endingSeenCount` is at least 6, so nobody who had it loses it. It plays the ending with everyone who has a present (six or seven).
- After any present screen: if all seven have presents and `endingSeenCount` is below 7, the seven-present ending plays (so a player who already had six sees the new one once Kanga and Roo are home); otherwise back to Choose a Friend as now.
- New field **`scenesSeen`**: for each friend, three flags (areas 1 to 3). Both new fields go into `freshSave` and the `loadSave` whitelist (booleans only; the count clamped to 0, 6 or 7).

### Assets

**Kanga and Roo's look** (Shepard's 1926 drawings, as written; no Disney): both bare, no clothes. Kanga: a small deer-like head with a longish narrow muzzle and small bead eyes (no big cartoon eyes, no lashes); tall oval upright ears, narrower than Rabbit's; a slim neck, narrow sloping shoulders, short forearms held close to the chest, big hind feet; a long thick tapering tail that reaches the ground (she leans back on it to sit); a visible pouch lip. Muted rosy fawn **#B58F7A** with a cream front **#E8D9C2** (clearly apart from Rabbit's grey-brown #9C8872). Roo: tiny, paler **#C9AA92**, a round head, big ears for his size, a short muzzle, a short thin tail and an eager forward lean.

**Concept first:** one concept picture of Kanga and Roo (nanogen, with the style anchor as the reference image, a few cents), then a lineup of the clay Kanga beside Rabbit, Pooh and Eeyore at play size before any clip is baked. A second concept sheet (one image) for the sandwich, the mittens, the nook, the basket and Rabbit's list and pencil.

**Models** (claygen, free). The body is split into `cast/kanga-body.js` (an empty pouch with a visible lip) and `cast/roo-body.js`, so a waiting Kanga never shows a second Roo. Play size is height × 314 px per metre.

| Model | Height | On screen | Bake | Clips (frames @ fps) |
|---|---|---|---|---|
| `kanga` (Roo baked in the pouch, head and paws showing) | 0.41 m | about 129 px | heightPx 272, `--size 340` | idle 8@4, run (a bounding hop) 8@12, jump 4@12, fall 4@6, flinch 6@12, cheer 10@12; three-quarter: idle, cheer |
| `kanga-alone` (empty pouch) | 0.41 m | 129 px | as `kanga` | wait (seated, leaning back on her tail, watching) 8@4, idle 8@4 |
| `roo` | 0.16 m | about 50 px | heightPx 106, `--size 128` | idle 8@4, run 8@12, jump 4@12, fall 4@6, flinch 6@12, cheer 10@12, hop-out 6@12, hop-in 6@12 |
| `kanga-hold` (carrying the present, Roo's head and paws above it) | 0.41 m | 129 px | as `kanga` | idle, walk, lift, give; three-quarter: idle, give |
| `present-kanga` (from present.js) | 0.15 m | as the others | heightPx 98 | open |
| `mittens` (gift, a pair tied by a string, red #B5483B and cream) | 0.12 m | — | `--size 160`, into props/gift/ | still (the ending draws it bigger for a gold ribbon, as for the others) |
| `sandwich` (paper-wrapped, tied with string) | 0.10 m | about 31 px | `--size 80` (pickup and HUD icon) | still |
| `nook`, `nook-snowy` (hollow log from log-long's helper, plus snowcap.js) | 0.287 m tall, 0.637 m long | 90 × 200 px, opening 60 px (0.191 m) | heightPx 180 | still; the inside dark (#2E2219) so a sandwich reads; the opening box goes into sprite-meta.js |
| `basket`, `basket-snowy` (wicker, a red-and-cream checked cloth) | 0.12 m | about 38 px | heightPx 76 | still |
| seven `<friend>-scene` models | as each friend | as each friend | as each friend's sprite | three-quarter only, see the scenes |

Kanga's names avoid `sit`, which the scenes might want. `chooseClip` gives Kanga `run` at any speed over 20 (her run is the hop cycle; she has no walk). Every strip stays under 4096 px wide (Kanga's tail widens her frames: 10 frames × about 340 px). The seventh present colourway is **ink blue #3E5478** (lifted to 0x46608A for the studio light, like the others), with the usual red ribbon: darker and greyer than Pooh's balloon blue #6E8FB0 and bluer than Owl's teal #3F6E73; checked on the rebuilt art sheet beside the six.

**Sounds** (audiogen, a few cents): `pickup-sandwich` (a paper crinkle and a soft chime) and `roo-squeak` (played at rate 1.15 hopping out and 0.95 hopping home; also the "not here" peek and the squeak in the air). Roo's pop back from a fall reuses `splash` or `pit-poof` with the squeak. The scenes reuse existing sounds (below). Both new sounds join the play sound list.

**Re-made:** the art sheet (.gamegen/art-sheet), with Kanga, Roo, the mittens, the present, the sandwich, the nook and the basket; the story's page 2 (above); the title screenshot in the README; the social card (game/social-card.jpg, 1200x630) and the GitHub preview (media/github-social.jpg, 1280x640), re-shot from the seven-friend title.

### The end-of-area scenes

When a friend reaches an area's signpost in areas 1 to 3 (the Stream ends at the Pole with the present scene), a **4.5 s scene** plays before the tally card, in the manner of a chapter's last paragraph. Nothing about play changes: the area is already finished and saved when it starts.

**When it plays:** the first time each friend finishes each area (even in a "Go to" run), and after that only on a full run, never after "Look again" (the tally's "Look again" passes a `lookAgain` flag) or in a "Go to" run. It's marked seen in `scenesSeen` (saved) as it starts.

**The scene state.** `finishArea` saves and plays the tally flourish as now, then, instead of opening the tally, sets `S.scene = { t: 0 }`:
- 0 to 0.3 s: the HUD and the pause button fade out; touch buttons hide (as on the tally).
- 0 to 1.2 s: the world layer zooms from 1.0 to 1.12 (ease out) about the friend's chest, inside drawWorld's transform, so the parallax layers aren't stretched and the world still fills the view.
- 0.5 s: a stop-motion cut from the side cheer to the friend's three-quarter scene clip, looping.
- 0.8 s: a paper strip rises from the bottom (0.25 s) with `page-swish` at 40%.
- 1.4 s: one small foley sound, below.
- 4.5 s: the tally opens.

**Skipping:** any fresh press (jump, ok, back, pause, pouch, any key or pad button, a tap or a click anywhere) after 0.5 s goes straight to the tally. Anything already held when the scene starts is ignored until let go, and the skipping press is used up (cleared), so it doesn't also choose on the tally. The tally already ignores input for its first 0.6 s, which covers the press after that. Pause isn't offered during a scene (Esc skips it).

**The strip:** paper, 800 × 92 logical px, centred, its bottom 24 px above the bottom of the view and above the safe area on phones, Patrick Hand at 25 px, at most two lines; every line is at most 124 characters, checked at build.

**For the build and tests:** the seven scene strips are loaded with the area (in `areaAssets`, for areas 1 to 3); `S.state()` reports `scene` (`{ t, friend, area }` or null); the debug hook gains `skipScene()`, so replays and play-tests never wait on it.

**The clips** (one `<friend>-scene.model.js` each, three-quarter pass only, the prop sculpted in, since claygen has no attach points; 10 frames at 6 fps unless noted) and their sound at 1.4 s:
- Pooh, `eat`: sitting, a honey pot in his lap, paw to the pot and to his mouth. `pickup-honey`, quiet.
- Piglet, `count`: standing, three haycorns on the snow before him, pointing at each in turn. `pickup-haycorn`, quiet.
- Eeyore, `munch`: a thistle in his mouth, chewing slowly. `thistle-rustle`.
- Owl, `read`: standing on the ground, a letter held upside down in his wing tips, nodding. `pickup-letter`.
- Rabbit, `list`: a blank paper and a pencil, writing and ticking. `page-swish`, quiet.
- Kanga and Roo, `tidy`: Kanga seated on her tail, smoothing Roo's ears, Roo up in the pouch holding a sandwich high. `pickup-sandwich`, quiet.
- Tigger, `bounce`: bouncing on the spot, 8 frames at 8 fps. `tigger-bounce`.

**The 21 lines**, written for the game in Milne's manner (nothing quoted from the books), one sentence each, none assuming anything was gathered:

| Friend | 1, the Wood | 2, the Frosty Pines | 3, the Larch Spinney |
|---|---|---|---|
| Pooh | So Pooh sat down by the signpost and had a little something, to keep him going, because it was still nearly a long way. | Pooh had a very small smackerel under the pines, which is the quietest kind, so as not to wake anything that was Sleeping. | Pooh counted the Woozles twice and got a different number each time, so he had a little something to help him think. |
| Piglet | Piglet counted everything twice, to be sure, and found that he had been a Very Brave Animal all morning, or nearly. | Piglet had tiptoed past a whole Heffalump, and he told himself it hadn't been so very big, really, for a Heffalump. | Piglet looked back at the Woozle tracks and decided that, now he came to think of it, he had hardly been frightened at all. |
| Eeyore | Eeyore ate a thistle slowly, because somebody had to, and said that as Woods went it hadn't been the worst. | Eeyore said the pines had been cold and the snow had been wet, which was just what he'd expected, so he wasn't disappointed. | Eeyore looked at all the Woozle footprints and said that some people had a great many friends, and went on munching. |
| Owl | Owl read a letter to himself, upside down, and said it was clearly about Expotitions, which was what he'd thought all along. | Owl told nobody in particular that a pine is a kind of tree, and then read the next bit of his letter, which was longer. | Owl said that Woozle, properly spelt, has a great many letters in it, and that he would write them all down presently. |
| Rabbit | Rabbit made a list of Things Done and a list of Things Still To Do, and was pleased to see that the second one was shorter. | Rabbit wrote PINES, QUIETLY, DONE at the bottom of his list and underlined it twice, because that is what Organizing is. | Rabbit counted the Woozles, wrote down a number, crossed it out, and decided it was the sort of thing for a Committee. |
| Kanga and Roo | Kanga tidied Roo's ears, which had got untidy in the Wood, and Roo said he wasn't a bit tired, and yawned. | Roo wanted to know whether Heffalumps liked sandwiches, and Kanga said they would talk about it after his rest. | Roo said he had very nearly seen a Woozle, and Kanga said that was quite near enough for one day, dear. |
| Tigger | Tigger bounced on the spot to show that Tiggers don't get tired, and then bounced a bit more in case anybody hadn't seen. | Tigger had been quiet for nearly all of the pines, which he said was the longest anybody had ever been quiet, ever. | Tigger said Woozles were the sort of thing Tiggers weren't afraid of, mostly, and bounced to show how much he wasn't. |

### Change, 2026-12-15: Roo through Piglet's burrows

Requested: "Roo can also squeeze through Piglet's little root-burrows" (from the suggestions after publishing; "Do both of those.").

- Each area's burrow (the 75 px space under Piglet's bank; Roo is 50 tall, Kanga 110) now holds one of Roo's sandwiches, moved from a hollow log, so the logs hold two and the burrow one; Kanga still has two on her own path. Sandwiches: area 1 at x 2430 (bank 2300-2800), area 2 at 1410 (1280-1680), area 3 at 2610 (2480-2920), area 4 at 680 (550-950), all at y -25, Roo's only.
- A pouch spot just before each bank (`kanga.burrow` in the level: x 2200, 1150, 2380, 420), checked legal for a hop-out (plain wide ground, clear of edges and creatures). The first time Kanga stands there with Roo home she says "Roo could fit under those roots, I expect." (cleared when he hops out, like the basket line). A respawn there replaces any marker under a burrow bank in her run.
- The solver makes two Roo trips: from the basket for the logs' sandwiches, and from the burrow spot for the one under the bank (each trip takes only its own, so area 3's burrow, next to a log, never sends Roo the wrong way). tools/kanga-test.mjs checks each burrow: the hop-out is legal, Roo walks under and gets it, he's home within 0.6 s, and Kanga walking at it stops at the bank's edge.

### Change, 2026-12-15: credits, walkthrough fixes, scene length

- Credits: gamegen, claygen and claymation (which claygen's sculpting is adapted from, by Narinthon Yangngam, MIT) are underlined links inside their lines, reachable by keys and controller; no gamegen button; no Disney line anywhere (the person's call).
- From the walkthrough run: the pit fill starts at the lower side's top (a dark block sat on the lower ground where a pit met a raised ledge); the seven-present ending is spread 104 apart with smaller boxes and gifts, the parcel at x 792; Owl hovers on his present screen, carrying it by the bow; Roo's leash prompt shows over the teaching hint, which fades back after; the page description says seven friends.
- End-of-area scenes last long enough to read their line: at least 4.5 s, otherwise 1.8 s plus a second for every three words (8 to 10.5 s for the current lines). Any key skips, as before.
- Three loose ends the person didn't like, fixed: the snowy burrows' inside is cool dark earth (a pale blue-grey read as a hole in the picture); each Woozle pair's first walker is drawn a step further back (13 px higher, 0.9 size, drawn first), so when they meet one passes behind the other (looks only: bumps unchanged, no routes re-solved); Eeyore's present box is mirrored so its lid flies into the gap ahead of him, not across his legs.
- Credits, at the person's word: the claymation line is dropped (claygen's own page credits claymation, with its licence; the game ships only sprites, none of its code), so the Credits screen, the README and the plans page link gamegen and claygen only. The lines are re-spaced and Back sits clear of the dialog's bottom edge.

