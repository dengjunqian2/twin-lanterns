# Twin Lanterns — 双灯图鉴 🏮

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dengjunqian2/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dengjunqian2/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Built for the [Best Spot-the-Difference Game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) bounty on make.fun.

**Two pictures, one lantern-lit world.** The ORIGINAL and its TWIN sit side by side — but the twin has been quietly altered. Click every difference on either picture before the lanterns burn out: found spots get a glowing marker ring on both panels, the **REMAINING** counter ticks down, combos climb, and clearing a level earns 1–3 stars.

![Main gameplay — twin pictures, found markers, remaining counter](screenshots/shot-1-gameplay.png)

## ✨ What's inside

- **48 campaign levels** — 8 scene packs × 6 levels, differences growing 3 → 5 → 6 → 8 → 10 → 12:
  🏮 Night Market · 🍵 Teahouse · 📚 The Study · 🌸 Courtyard Garden · ⛵ Harbor at Dusk · ⛄ Snow Cabin · 🥕 Morning Market · 🔭 Observatory
- **9 kinds of trickery** — 👻 vanishing objects, ✨ sudden guests, 🎨 color swaps, 🐾 sneaky shuffles, 🔷 pattern twists, 🔭 grow & shrink, 🪞 mirror flips, 🏮 lantern lights on/off, 🀄 glyph swaps (the character on a lantern, sign or scroll changes)
- **5 modes** — Campaign map, 📅 Daily Challenge (date-seeded), ♾ Endless Lanterns (countdown rounds, +25s and one more difference per round, up to 12), ⚡ Time Rush (10 differences in 90s, +2s per find), 👥 2-Player Versus (P1 clicks left, P2 clicks right, leader wears a 👑, first to finish wins)
- **4 difficulties** — Easy / Normal / Hard / Master (subtle shade shifts, no hints, harsher penalties)
- **Tools** — 💡 tiered hints (① zone + kind → ② lantern glow → ③ pinpoint ring), 🔍 2.3× magnifier lens, ⏸ pause, combo bonuses, click ripples + floating score popups, wrong-click shake + time penalty
- **Meta** — 30 achievements, gallery + 9-entry difference codex, statistics ledger, star settlement cards, localStorage save
- **Bilingual** — English UI with one-tap 中文 toggle; WebAudio-synthesized chimes & ambient music; celebration particles
- **100% procedural art** — every scene is painted with Canvas vector shapes (52 objects per picture in 6 depth rows, layered backgrounds, festival-goers, pinwheels and gift boxes among the cast), zero external assets, zero network requests, fully offline

![Level map — 8 scene packs](screenshots/shot-2-map.png)

## 🎮 How to play

Open `game/index.html` in a desktop browser (works from `file://`, no server needed).

1. Pick **Continue**, the **Level Map**, or a mode from the title screen.
2. Click a difference on **either** picture. The HUD shows how many **remain**, the timer, combo and score.
3. Stuck? **Hints** (`H`) escalate in three tiers — zone + kind, lantern glow, then a pinpoint ring — or use the **Magnifier** (`M`) to zoom in. `Esc` pauses.
4. Wrong clicks cost time and reset your combo — consecutive finds earn growing bonuses.
5. Clear levels to earn stars, unlock new scene packs, and chase all **144 stars** and **30 achievements**.

![Star settlement](screenshots/shot-3-settlement.png)
![2-Player Versus on Hard with magnifier](screenshots/shot-4-versus.png)

## 🛠 Tech notes

- `game/` — `index.html`, `style.css`, `i18n.js`, `audio.js`, `scenes.js` (44 object painters + 8 background painters), `engine.js` (seeded difference injection: same seed ⇒ same level; twins are pixel-identical except the differences), `app.js` (state machine, modes, meta systems). Classic scripts only, so `file://` just works.
- Screenshots are real renders of deterministic states: open `game/index.html?shot=1` … `?shot=4` to reproduce them exactly.
- `main.ts` — Node 22 entry point: `MAKEFUN_OUTPUT_DIR=<dir> node main.ts` copies `game/` + `screenshots/` to the output directory and writes `dossier.json` via the vendored make.fun library (`vendor/makefun-game.ts`, unmodified from the kit starter).

## 📄 License

MIT — see [LICENSE](LICENSE).
