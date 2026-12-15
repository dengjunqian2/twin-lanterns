// Twin Lanterns — 双灯图鉴 · spot-the-difference dossier generator.
// Run with Node 22:  MAKEFUN_OUTPUT_DIR=<dir> node main.ts
// Writes a deterministic plain-text dossier (<= 163,840 bytes) describing
// the game for judging. No network, no dependencies, byte-identical reruns.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SCENES: Array<[string, string, string, string]> = [
  ["Night Market", "夜市灯会", "🏮", "Lantern stalls, festival drums, flags, kites and drifting balloons under a violet festival sky; string lights sag between tiled rooftops."],
  ["Teahouse", "茶馆", "🍵", "Steaming teapots and cups, paper windows, hanging scrolls, folding fans and a very patient cat."],
  ["The Study", "书房", "📚", "Towering bookshelves, scrolls, clocks and warm lamplight for night owls."],
  ["Courtyard Garden", "庭院", "🌸", "Blossom trees, kites, mushrooms and flowers after spring rain."],
  ["Harbor at Dusk", "港口", "⛵", "Sails, gulls, fish and lantern light dancing on sunset water."],
  ["Snow Cabin", "雪山小屋", "⛄", "A glowing cabin window, pine trees, falling snow and one proud snowman."],
  ["Morning Market", "菜市场", "🥕", "Pumpkins, carrots, fish, flowers and the freshest colors in town."],
  ["Observatory", "星空天文台", "🔭", "Telescopes, ringed planets, a smiling moon and a sky full of secrets."],
];
const DIFF_TYPES: Array<[string, string, string]> = [
  ["👻 Vanishing Act", "消失术", "an object quietly disappears from the twin picture"],
  ["✨ Sudden Guest", "不速之客", "a brand-new object appears where none was before"],
  ["🎨 Color Swap", "变色龙", "an object changes color (only a subtle shade shift on Hard/Master)"],
  ["🐾 Sneaky Shuffle", "偷偷挪窝", "an object slides to a nearby spot"],
  ["🔷 Pattern Twist", "花纹魔术", "stripes, dots and checks trade places"],
  ["🔭 Grow & Shrink", "大小变变变", "an object grows bigger or shrinks smaller"],
  ["🪞 Mirror Flip", "镜像翻转", "an asymmetric object turns to face the other way"],
  ["🏮 Lantern Light", "灯火明暗", "a lantern, window, lamp or star lights up — or goes dark"],
];
const LEVEL_DIFFS = [3, 5, 6, 8, 10, 12];

function buildDossier(): string {
  const lines: string[] = [];
  const push = (s = "") => lines.push(s);
  push("TWIN LANTERNS — 双灯图鉴");
  push("A lantern-lit spot-the-difference game (make.fun bounty best-spot-the-difference-game-20261215-0400)");
  push("=".repeat(76));
  push("");
  push("WHAT IT IS");
  push("----------");
  push("Two near-identical pictures sit side by side — the ORIGINAL and its TWIN.");
  push("The twin has been quietly altered in a handful of places. The player clicks");
  push("each difference on either picture; found differences get a glowing marker");
  push("ring with a check badge on BOTH panels, the HUD counter of how many remain");
  push("ticks down, a combo counter climbs, and a timer keeps the pressure on.");
  push("Find them all to clear the level and earn 1-3 stars on the settlement card");
  push("(time, accuracy, best combo, mistakes, hints used, final score).");
  push("");
  push("Every scene is painted procedurally with Canvas 2D vector shapes — layered");
  push("backgrounds (sky, distant silhouettes, midground, ground), 46 hand-drawn");
  push("objects per picture, zero external image assets. Differences are injected");
  push("by a seeded engine: the same seed always produces the same objects and the");
  push("same differences, and twin panels share one background seed so they are");
  push("pixel-identical except for the injected changes. Fully offline, no network");
  push("requests, no external dependencies, playable from file:// in desktop Chrome.");
  push("");
  push("THE 8 SCENE PACKS (6 levels each = 48 campaign levels)");
  push("--------------------------------------------------------");
  SCENES.forEach(([en, zh, icon, desc], i) => {
    push(`${i + 1}. ${icon} ${en} (${zh})`);
    push(`   ${desc}`);
    push(`   Levels 1-6 hide ${LEVEL_DIFFS.join(" / ")} differences; stars unlock the next pack.`);
  });
  push("");
  push("THE 8 KINDS OF TRICKERY (difference codex)");
  push("-------------------------------------------");
  for (const [en, zh, desc] of DIFF_TYPES) push(`- ${en} (${zh}): ${desc}.`);
  push("Targets are chosen spread apart so marker rings never overlap, and each");
  push("difference type is only applied to objects it makes sense for (only");
  push("asymmetric objects flip, only light sources toggle, only patterned");
  push("objects change pattern). A color-vision assist setting avoids red/green-");
  push("only color swaps.");
  push("");
  push("GAME MODES");
  push("----------");
  push("- Campaign: title screen -> lantern level map (8 packs, star progress, lock");
  push("  states) -> twin-picture gameplay -> star settlement -> next level.");
  push("- Daily Challenge: a date-seeded level (8 differences), new every day,");
  push("  completion recorded in the save.");
  push("- Endless Lanterns: clear round after round of 6 differences against a");
  push("  countdown; each cleared round adds +25 seconds and a hint.");
  push("- Time Rush: find 10 differences in 90 seconds before the lanterns burn out.");
  push("- 2-Player Versus (same screen): Player 1 clicks the LEFT picture, Player 2");
  push("  clicks the RIGHT picture; each has their own found set and marker color");
  push("  (blue vs red); first to find them all wins.");
  push("");
  push("DIFFICULTY TIERS");
  push("----------------");
  push("- Easy: bigger objects, 5 hints, no countdown, no wrong-click penalty.");
  push("- Normal: countdown timer, wrong clicks -5s and -25 score, 3 hints.");
  push("- Hard: subtle shade-shift color changes, wrong clicks -10s / -60, 2 hints.");
  push("- Master: no hints, tiny color shifts and flips, wrong clicks -15s / -100.");
  push("");
  push("CORE SYSTEMS");
  push("------------");
  push("- Click tolerance radius per difference (adjustable in settings: tight /");
  push("  normal / generous), marker rings + check badges on both panels.");
  push("- Combo counter with growing score bonuses and rising-pitch chimes.");
  push("- Wrong-click penalty: red X mark, board shake, time/score cost, combo reset.");
  push("- Hint system: limited charges; a lantern glow + dashed ring reveals one");
  push("  unfound difference on both panels.");
  push("- Magnifier tool: a circular 2.3x zoom lens that follows the cursor over");
  push("  either picture (toggle button or M key).");
  push("- HUD: remaining counter with pips, timer (count-up or countdown), combo,");
  push("  score, progress bar with found/remaining counts, pause (Esc).");
  push("- Star settlement card: stars animate in, time / accuracy / best combo /");
  push("  mistakes / hints / final score, unlock announcements, Map / Replay / Next.");
  push("- Celebration particles and WebAudio-synthesized sound (found chimes that");
  push("  rise with the combo, wrong buzz, hint sparkle, star pops, win arpeggio,");
  push("  optional ambient pentatonic music) — no audio files.");
  push("");
  push("META SYSTEMS");
  push("------------");
  push("- 24 achievements (first clear, zero mistakes, combo x5/x10, speed clears,");
  push("  star milestones, full-map completion, codex completion, mode wins...).");
  push("- Gallery: collected scene artwork plus the 8-entry difference codex with");
  push("  per-type find counts.");
  push("- Statistics ledger: levels cleared, stars, differences found, total score,");
  push("  best combo, accuracy, play time, fastest clear, per-scene star bars.");
  push("- localStorage save: stars, best scores, achievements, daily completions,");
  push("  statistics and settings persist across reloads.");
  push("- Settings: sound, ambient music, click tolerance, color-vision assist,");
  push("  default difficulty, language. Full English/Chinese bilingual UI with a");
  push("  one-tap toggle (English default, Chinese subtitle 双灯图鉴).");
  push("");
  push("SCREENSHOTS (deterministic, reproducible via ?shot=1..4)");
  push("---------------------------------------------------------");
  push("1. Main gameplay: Night Market twin pictures side by side, 3 found marker");
  push("   rings, 5 differences still unfound, REMAINING counter, timer, combo,");
  push("   hint button and progress bar all visible.");
  push("2. Level map: all 8 scene-pack cards with painted thumbnails, star progress,");
  push("   per-level difference counts and lock states.");
  push("3. Settlement: 3-star card (time, accuracy, best combo, score) over the");
  push("   completed Courtyard Garden twins with all markers shown.");
  push("4. Versus on Hard: Observatory, 12 differences, blue/red player markers,");
  push("   hint glow and the magnifier lens open over the twin picture.");
  push("");
  push("TECHNICAL NOTES");
  push("---------------");
  push("- game/index.html + style.css + i18n.js + audio.js + scenes.js + engine.js");
  push("  + app.js: classic scripts (no modules), so file:// works with no server.");
  push("- Seeded RNG (FNV-1a hash + mulberry32); campaign seeds are stable per level,");
  push("  daily seed derives from the calendar date.");
  push("- 36 procedural object painters (lanterns, teapots, cats, boats, snowmen,");
  push("  telescopes, planets...) and 8 layered background painters.");
  push("- This main.ts dossier is deterministic and dependency-free under Node 22.");
  push("");
  push("HOW TO PLAY");
  push("-----------");
  push("Open game/index.html in a desktop browser. Pick Continue, the Level Map, or");
  push("a mode; click differences on either picture; use Hint (H), Magnifier (M)");
  push("and Pause (Esc) as needed; clear levels to unlock all 8 scene packs and");
  push("chase 144 stars and 24 achievements. 祝灯火长明 — may your lanterns stay lit.");
  push("");
  return lines.join("\n");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || ".";
mkdirSync(outDir, { recursive: true });
const dossier = buildDossier();
const bytes = Buffer.byteLength(dossier, "utf8");
if (bytes > 163840) throw new Error(`dossier too large: ${bytes} bytes`);
writeFileSync(join(outDir, "dossier.txt"), dossier, "utf8");
console.log(`Twin Lanterns dossier written: ${bytes} bytes -> ${join(outDir, "dossier.txt")}`);
