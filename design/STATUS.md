# An Expotition to the North Pole

## Requests

1. (new game) `A gentle 2D side-scrolling platformer in a stop-motion claymation style. You pick one of five friends from the public domain Winnie the Pooh books, which includes the 1926 book (Pooh, Piglet, Eeyore, Owl or Rabbit) and The House at Pooh Corner, which allows Tigger. You make your way through the Forest to the North Pole where you get a present for Christopher Robin. Once you play through as everybody there's an ending where they open presents together with Christopher Robin. Perhaps on the title/selection screen the character is holding a present once you've got it for them so you know who you've gotten it with. Each friend plays a little differently, in a way that suits them, and gathers things they'd love, like Pooh and his honey pots. Bees, other suitable enemies/obstacles, a Woozle and a Heffalump get in the way, but nobody ever gets hurt: a bump just makes you flinch. The book never describes the Woozle or the Heffalump, so make them our own. Lean into classic Milne and stay strictly in the public domain: the 1926 book and E. H. Shepard's 1926 drawings only, nothing from Disney. Each play through is a few minutes long, and worth playing as all the characters without being too hard. --budget 25 --share-design --art-sheet --walkthrough --trailer --gamepad --feedback --publish --no-confirm`

- "Six Pine Trees isn't a very good name" / "Also not a great name" (of "The Heffalump Trap") / "Where the Heffalump Sleep sounds good maybe, unless that works better as a surprise, then could use what you had." → area 2 is now The Frosty Pines.

2. (change) "Why does pooh just slide thorugh  thistles? There are some background trees in The Frosty Pines just floating in the air. When standing still Pooh is sometimes floating slightly above the ground."
3. (change) "It feels weird to leave out Kanga and Roo if they were in the covered books. There could play as one friend and there could be a key to hop Roo out of Kanga's pouch to get into small places or something. I like the idea overall. Consider how complicated and report. I def like the short end-of-area scene for each friend you proposed."
4. (change) #1: Floating pooh (https://github.com/zeveck/expotition/issues/1), with: "I put a screenshot of the floating Pooh in Issue #1. You can close that if you fix it. For each change, make sure to fix it carefully and have the fix reviewed. When done, go ahead and --publish --no-confirm."
5. (change) "Let's go ahead and say you should include Kanga and Roo and include that in what you Publish."
6. (note) "As we go keep track of feedback that's worth filing to generally improve gamegen/claygen."
7. (change) "Taller thistles seems a good idea anyways. Visually they were very flat."
8. (change) "The Pause menu is getting slightly cut off when I view it in a browser."
9. (change) "Tigger should probably go higher each successful \"bounce\"?"
10. (change + trailer) "Do both of those." (of `/gamegen --trailer` and `/gamegen --change Roo can also squeeze through Piglet's little root-burrows`)
11. (walkthrough) "You'll probably then want to redo the walkthrough, again keeping an eye out for bugs to fix and gamegen/claygen feedback."
12. (change) "In credits gamegen should be a link instead of its own button. I'm not sure if we should mention Disney at all. Do we have to? Is it useful? We may want to credit the repo library claygen is based on."
13. (change) "Do not mention Disney anywhere in the README."
14. (change) "none of these sound great. where are they?" (of: Eeyore's lid across his legs at the ending, Woozles walking through each other, the snowy burrows' flat blue-grey inside)
15. (report) "Double check that those are useful fixes that'll reliably improve gamegen in general and file them"
16. (change) "The Back button is too near the bottom of the credits dialog and looks oddly place. I guess maybe we should drop the line about claymation as long as we explain that in claygen if we're linking to claygen?"

## Settings

- Platform: both (desktop and phone)
- Target: web
- Stop-motion: yes
- 3D: no (2D side-scroller with clay sprites rendered from claygen models)
- Gamepad: yes
- Feedback: on (Report a bug files issues in zeveck/expotition)
- Budget: $25
- Rounds: 2
- Share design: page (with mockups, $5 of the budget)
- Art sheet: yes · Walkthrough: yes · Trailer: yes
- Trailer: media/trailer.mp4 (page: https://synapticnoise.com/plans/expotition/trailer/)
- Walkthrough: https://synapticnoise.com/plans/expotition/walkthrough/
- GitHub preview image: to upload (none set)
- Publish: yes, at the end (GAMEGEN_DOMAIN synapticnoise.com, gallery zeveck/synapticnoise, plans page synapticnoise.com/plans, making-of on)
- No-confirm: yes
- Credit: Rich Conlan (from GAMEGEN_CREDIT)
- ElevenLabs tier: creator
- Available: imagegen2, nanogen, audiogen, anim8gen, claygen, playwright-cli, ffmpeg (installed this run), Pillow (installed this run)
- Game folder: expotition/ (a new folder, next to another project)

## Phases

- [x] 1 Brief: design/BRIEF.md, with a checklist of everything asked for.
- [x] 2 Design: medium scope; six friends with a knack each, four winter areas, the Pole, and the present-opening ending.
- [x] 3 Design review: two rounds (60 findings, all dealt with; no must-fix left). Re-read against the request: everything is in.
- [x] 3b Share design: Plans page: yes. Art sheet: https://synapticnoise.com/plans/expotition/art/ (on the plans page, anyone can see it). Design shared: https://synapticnoise.com/plans/expotition/, as a page on the plans page (anyone can see it); card status Planned. Pictures are real screenshots of the game in progress.
- [x] 4 Art, animation and audio: all accepted and in game/assets (cast, holds, three-quarter pass, 37 props, painted set, 56 sounds). imagegen2 ran out of OpenAI credit; nanogen used for paintings. $12.78 so far. (Art sheet still to make.)
- [x] 5 Build: all four areas built (three by helpers), solver-proven for all six friends; whole game plays New Game → six presents → ending → select with all presents. Area 2 renamed The Frosty Pines.
  - Milestone 1-2 done: engine (friends.js, world.js, sim.js), area 1 with all six routes, solver (tools/solve.mjs) proves area 1 for all six (5/5, no bumps), replays pass in the browser. Art and sound in. Title, story, select, tally, present, pause, settings, how-to, credits, a first ending, gamepad (PS + wake fix), touch, icons, manifest, PWA settings.
  - Doing: areas 2-4 (three helpers, progress in .gamegen/progress/area2-4.md). Next: sleeper/pit-wall/water/pole drawing checks per area, the full ending, art sheet, full play-test.
- [x] 6 Play-test: whole game New Game → ending in one run; all 24 area/friend solutions replayed in the browser; first-load filmed (desktop, phone); no flashing screens; Xbox and PS glyphs; console clean. Offline/update/install re-checked after the last edit (Phase 9).
- [x] 7 Final review: two rounds. Round 1 must-fixes (held direction moving the tally focus; present saved 0.9 s late) fixed with 14 should-fixes; round 2 confirmed and found 3 small ones, fixed.
- [x] 8 Polish (+ walkthrough, trailer): polish review done, 13 should-fixes fixed (opaque panels, no lone words, ending prompt, area card on paper, knitted muffler, clay-style stream, tunnel, rosettes above heads, first load cream, touch buttons solid, ledge-end feet). Walkthrough (11 chapters, 61 pictures, one full run) and trailer (48.6 s) made. They found: How to Play text into Owl's picture, muffler at knee height, present screen could open after leaving the area, and the solver's rewind not clearing creature state (Stream routes for Pooh plain and Eeyore bumped or failed when played straight through). All fixed; tools/verify.mjs now replays every route straight through. Art sheet rebuilt with every asset (it had only a sample). Trailer recut without the Heffalump (kept a surprise).
- [x] 9 Wrap up (+ publish): preview pictures, README (making-of), Pages workflow. Offline, update and install checked on a stamped copy; full run of all six to the ending clean. Published 2026-12-14 at https://expotition.synapticnoise.com/ (repo zeveck/expotition, public; DNS added at GoDaddy; HTTPS on). Added to the top of synapticnoise.com; plans card Published with Walkthrough and Trailer; trailers page updated. Total cost $12.97 of $25.

## Change round, 2026-12-15 (requests 2 to 9)

- [x] Bugs: Pooh's walk restored (partial sprite loads now merge), ground line, far ground under the trees, thistles taller and layered. Issue #1 fixed (commit says "Fixes #1"). Reviewed.
- [x] Pause menu fits (auto-compact). Tigger's bounce chain (higher each bounce, capped near banks). Reviewed, with fixes.
- [x] Kanga and Roo: physics, nooks and basket in all four areas, solver routes (all 5/5, 0 bumps), tests (tools/kanga-test.mjs), play integration, pouch control on keys, pad and touch, seven-friend screens, saves v2 (version 1 migrated, never wiped), seven-present ending. Clay: kanga, kanga-alone, roo, kanga-hold, present-kanga, sandwich, mittens, nook(s), basket(s). Reviewed twice, with fixes.
- [x] End-of-area scenes: 21 lines, seven scene clips, skip rules, scenesSeen. Reviewed.
- [x] Walkthrough-found fixes: hint paper fades with its text, Kanga's present card, basket line, teaching-hint fade. Reviewed.
- [x] Checks: verify.mjs (only the known area 4 Eeyore plain bumps), kanga-test all pass, full run of all seven to the ending in the browser clean, phone touch check, offline and update on a stamped copy.
- [x] Re-made: art sheet, walkthrough (12 chapters), README, social card, GitHub preview (media/github-social.jpg, to upload by the person).
- Costs this round: concepts $0.15, sounds $0.24 = $0.39 (total $13.36 of $25). Clay models free.
- [x] Published 2026-12-15 (--no-confirm): pushed to zeveck/expotition, deploy green, issue #1 closed by the fix. Live game checked on desktop and phone (no missing files, no errors). Plans page updated (design page chapter, plan copies, card text), art sheet and walkthrough re-published there, gallery card text updated; all pages' pictures load.
- Not re-made: the trailer (it shows the old frozen-pose Pooh walk); `/gamegen --trailer` makes a new one.
- Tool feedback kept in .gamegen/tool-feedback.md (12 gamegen items, 2 claygen).

## Notes

- Done early, in parallel with the review: 10 concept pictures, the 10 clay characters (sprites in .gamegen/candidates/sprites/), and all audio (game/assets/audio/).
- Next: prop sculpting (3 helpers), bg-1 + test frame, mocks, share design.

## Round, 2026-12-15 (requests 10-13)
- Roo through Piglet's root-burrows: one of Roo's sandwiches under each area's burrow bank, a pouch spot before it, Kanga's line, solver trips, tests. Reviewed; review fixes reviewed.
- Credits: gamegen, claygen, claymation as links; no Disney line in the game or README.
- Walkthrough redone from a fresh full run (12 chapters, 99 pictures), then retaken after its bug fixes: the pit dark block, the seven-present ending, Owl's present screen, the leash prompt, "six friends" in the page description. Fixes reviewed.
- Trailer remade (56.2 s, 28.3 MB): media/trailer.mp4, page in .gamegen/trailer/. From it: end-of-area scenes now last long enough to read.
- Published 2026-12-15: game at https://expotition.synapticnoise.com/ (deploy green, live run of Kanga area 1 5/5 with the burrow, credits checked); plans page, walkthrough (99 pictures), trailer page and trailers page updated.

- Then, at the person's word: the snowy burrows' inside is earth, Woozle pairs pass behind each other, Eeyore's lid flies clear (reviewed); published, and the walkthrough retaken from a third full run and republished. Tool feedback filed: gamegen #68-#76, claygen #24.
- Trailer remade a third time to a plan the person agreed (57.5 s: a calm opening on Pooh's balloon, one paced moment per friend, Pooh's scene, two cards; no area cards, no Roo card). Credits: Back clear of the edge, claygen linked without a separate claymation line (gamegen #77 filed to match). Both published; trailer page live.
- Change (2026-12-27): "Report a bug" files reports itself through the shared report server, with the screenshot, Speak and the controller in the form; gamegen's current report.js and gh-feedback 2026.12.27. The controller followed is the one in use, not the first listed. Holding Create for a second reports a bug; a tap still counts as "any button" (it skips a scene), now as it's let go. Closing the form with a button does nothing else in the game. Checked with feedback-check.cjs and by hand with a pretend controller.
