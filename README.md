# An Expotition to the North Pole

*Seven friends, one Forest, and a present for Christopher Robin.*

A gentle side-scrolling platformer in stop-motion clay. Pick one of seven friends from the Forest (Pooh, Piglet, Eeyore, Owl, Rabbit, Kanga and Roo, or Tigger), each with a knack of their own, and walk from golden autumn into deep snow to the North Pole, gathering the things they love on the way. Nobody ever gets hurt: a bump just makes you flinch. At the end of each area there's a little scene, and when everyone has found a present they open them together with Christopher Robin.

**[▶ Play An Expotition to the North Pole](https://expotition.synapticnoise.com/)** in your browser. No install, works on desktop and on phones.

![The title screen: the seven friends in clay in a snowy wood](media/screenshots/title.png)

[![Watch the trailer](media/trailer.jpg)](https://synapticnoise.com/plans/expotition/trailer/)

Watch the [trailer](https://synapticnoise.com/plans/expotition/trailer/), or follow one whole run in the [walkthrough](https://synapticnoise.com/plans/expotition/walkthrough/).

## The friends and the Forest

| | |
|---|---|
| ![Choose a Friend: seven clay friends on snowy mounds, some holding presents](media/screenshots/choose-a-friend.png) | ![Pooh in the Hundred Acre Wood, about to float up to the honey pots on his balloon](media/screenshots/wood-pooh-floats.png) |
| **Choose a Friend.** Each one plays a little differently, and holds their present once they've found it. | **The Hundred Acre Wood.** Pooh floats on his balloon to the honey pots. |
| ![Tigger bouncing high among snowy pine branches towards a jar of malt](media/screenshots/pines-tigger.png) | ![Tigger bouncing up from two Woozles to high ledges in the Larch Spinney](media/screenshots/spinney-woozles.png) |
| **The Frosty Pines.** Tigger bounces up to the high branches. And go very quietly. | **The Larch Spinney.** Tigger bounces up over a pair of Woozles. |
| ![Owl flapping up to letters on snowy branches by the Stream](media/screenshots/stream-owl.png) | |
| **The Stream.** Owl flaps and glides to the letters. Then on to the Pole. | |

- **Pooh** floats on his balloon, and gathers honey pots.
- **Piglet** is Very Small: he fits in burrows and has a little second hop. Haycorns.
- **Eeyore** plants his feet against the gusts. Thistles.
- **Owl** flaps and glides. Letters.
- **Rabbit** dives into leaf piles and snowdrifts and tunnels through. Carrots.
- **Kanga and Roo** play as one: press Down (or S) and Roo hops out of the pouch to fetch sandwiches from hollow logs and Piglet's root-burrows, then hops home.
- **Tigger** bounces, higher and higher with each bounce in a row. Extract of Malt.

Bees, Woozles, snow clumps and a Heffalump (our own: the book never says what Woozles or Heffalumps look like) get in the way.

## How to play

- **Walk:** arrow keys or A and D. **Jump:** Space, Up or W; hold it to go higher.
- **Knack:** your friend's own move, mostly a second press in the air (see How to Play in the game). Kanga and Roo: Down or S lets Roo out and calls him home (□, X or Y on a controller; the Roo button on a phone).
- **Pause:** Esc or P. **Mute:** M.
- **Controller:** plug one in and press any button (PlayStation, Xbox and similar).
- Found a bug? Pause and pick "Report a bug", press Ctrl+Shift+F, or hold Create on a controller for a second.
- On a phone, hold it sideways and use the on-screen buttons. You can install it as an app (Settings, then Install app, or your browser's menu) to play full screen, even offline.

A run with one friend is four short areas, a few minutes in all. Your best for each area, the gold ribbons (all 20 things) and the presents are saved in your browser.

## How it was made

An Expotition to the North Pole was made by [Claude Code](https://claude.com/claude-code) with [gamegen](https://github.com/zeveck/gamegen), from this request:

> A gentle 2D side-scrolling platformer in a stop-motion claymation style. You pick one of five friends from the public domain Winnie the Pooh books, which includes the 1926 book (Pooh, Piglet, Eeyore, Owl or Rabbit) and The House at Pooh Corner, which allows Tigger. You make your way through the Forest to the North Pole where you get a present for Christopher Robin. Once you play through as everybody there's an ending where they open presents together with Christopher Robin. Perhaps on the title/selection screen the character is holding a present once you've got it for them so you know who you've gotten it with. Each friend plays a little differently, in a way that suits them, and gathers things they'd love, like Pooh and his honey pots. Bees, other suitable enemies/obstacles, a Woozle and a Heffalump get in the way, but nobody ever gets hurt: a bump just makes you flinch. The book never describes the Woozle or the Heffalump, so make them our own. Lean into classic Milne and stay strictly in the public domain: the 1926 book and E. H. Shepard's 1926 drawings only… Each play through is a few minutes long, and worth playing as all the characters without being too hard. --budget 25 --share-design --art-sheet --walkthrough --trailer --gamepad --feedback --publish --no-confirm

Then, about the second area's name: "Six Pine Trees isn't a very good name", "Also not a great name" (of "The Heffalump Trap"), and "Where the Heffalump Sleep sounds good maybe, unless that works better as a surprise, then could use what you had." It became **The Frosty Pines**, keeping the Heffalump a surprise.

Later changes, each made with gamegen's `--change`, fixed carefully and checked by fresh review agents:

> "Why does pooh just slide thorugh  thistles? There are some background trees in The Frosty Pines just floating in the air. When standing still Pooh is sometimes floating slightly above the ground."

> "It feels weird to leave out Kanga and Roo if they were in the covered books. There could play as one friend and there could be a key to hop Roo out of Kanga's pouch to get into small places or something. I like the idea overall. Consider how complicated and report. I def like the short end-of-area scene for each friend you proposed."

> "I put a screenshot of the floating Pooh in Issue #1. You can close that if you fix it. For each change, make sure to fix it carefully and have the fix reviewed. When done, go ahead and --publish --no-confirm."

> "Let's go ahead and say you should include Kanga and Roo and include that in what you Publish."

> "As we go keep track of feedback that's worth filing to generally improve gamegen/claygen."

> "Taller thistles seems a good idea anyways. Visually they were very flat."

> "The Pause menu is getting slightly cut off when I view it in a browser."

> "Tigger should probably go higher each successful "bounce"?"

So Pooh's walk plays again (it had been stuck in one pose), everyone stands on the ground, the trees reach theirs, the thistles grow tall, the pause menu fits, Tigger bounces higher and higher, Kanga and Roo joined the expotition, and each of the first three areas ends with a short scene for each friend.

Then, of two suggestions (a new trailer, and "Roo can also squeeze through Piglet's little root-burrows"):

> "Do both of those."

> "You'll probably then want to redo the walkthrough, again keeping an eye out for bugs to fix and gamegen/claygen feedback."

> "In credits gamegen should be a link instead of its own button. I'm not sure if we should mention Disney at all. Do we have to? Is it useful? We may want to credit the repo library claygen is based on."

> "Do not mention Disney anywhere in the README."

> "none of these sound great. where are they?" (of three small things left as they were: a present's lid across Eeyore's legs, Woozles walking through each other, and the snowy burrows' flat insides)

> "Double check that those are useful fixes that'll reliably improve gamegen in general and file them"

> "The Back button is too near the bottom of the credits dialog and looks oddly place. I guess maybe we should drop the line about claymation as long as we explain that in claygen if we're linking to claygen?"

So Roo now fetches a sandwich from under Piglet's bank in every area, the trailer and walkthrough were made again from the finished game (the walkthrough runs turned up a dark block at some pits, a crowded ending, Owl seeming to stand on his present, a prompt that never showed, and more, all fixed), the end-of-area scenes stay long enough to read, the credits link gamegen and claygen inside their lines, and the gamegen and claygen feedback worth filing went to their repos as issues.

gamegen designed the game, had review agents polish the design, made the art, animation, music and sound with these plugins, built it, and play-tested it:

- [claygen](https://github.com/zeveck/claygen): every character, creature and prop, sculpted in clay in code and rendered as stop-motion sprites.
- [nanogen](https://github.com/zeveck/nanogen): the painted miniature sets (backdrops, tree layers, ground strips).
- [imagegen2](https://github.com/zeveck/imagegen2): the style anchor and character concepts the clay was sculpted from, the Wood's backdrop, and the leaf pile.
- [audiogen](https://github.com/zeveck/audiogen): the music for each area and all the sound effects.

The design, its reviews and the screenshots are in [`design/`](design/). You can see all the art and sound on the [art sheet](https://synapticnoise.com/plans/expotition/art/).

## Replaying the tests

Every area has a recorded route for every friend in `game/src/data/` (one taking only the main path, one gathering all five things): the proof each can be finished. They need [Node.js](https://nodejs.org/) and nothing else.

- `node tools/verify.mjs` replays every route from a fresh start, straight through as the game plays it, and says whether each finishes, with its items and any bumps. Add an area and a friend (`node tools/verify.mjs 4 eeyore`) for just one.
- `node tools/solve.mjs <area> <friend|all> [--plain]` finds the routes again after a change to a level, using the game's own physics, and saves them.
- In the browser, with the game served, `__game.goToLevel(4, 'owl')` and then `__game.replay(<route>)` in the console plays one on screen.

## Playing locally

An Expotition to the North Pole is a plain web page with no build step. Serve the `game` folder with any static web server, for example:

    cd game
    python3 -m http.server 8000

then open http://localhost:8000.

## Credits

- An idea by Rich Conlan.
- After *Winnie-the-Pooh* by A. A. Milne (1926) and *The House at Pooh Corner* (1928), with drawings by E. H. Shepard.
- Made with [gamegen](https://github.com/zeveck/gamegen); the clay figures sculpted in code with [claygen](https://github.com/zeveck/claygen).
- Fonts: IM Fell English and Patrick Hand, under the SIL Open Font License (bundled in `game/fonts/` with their licences).
