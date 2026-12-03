import assert from "node:assert/strict";
import test from "node:test";
import {
  COLORS,
  DEFAULT_GRID_DPI,
  MAX_POOL_SIZE,
  POPOVER_ORDER,
  ROLL_MS_MAX,
  ROLL_MS_MIN,
  absoluteUrl,
  collectTokenDice,
  computeSpawnPoint,
  extractTokenPortrait,
  extractTokenPortraitUrl,
  facePath,
  formatPoolShort,
  padBounds,
  previewPath,
  randomFace,
  rollDuration,
  rollPath,
  sameSelection,
  sanitizePoolEntries,
  scaleById,
  sortTableDice,
  spinDegrees,
  stepFace,
  summarizePool,
} from "./dice.js";
import { DIE_KEY } from "./ids.js";

function sequence(values) {
  let index = 0;
  return () => values[index++];
}

test("randomFace stays inside the die's sides", () => {
  assert.equal(randomFace(6, sequence([0])), 1);
  assert.equal(randomFace(6, sequence([0.999])), 6);
  assert.equal(randomFace(20, sequence([0.999])), 20);
  assert.equal(randomFace(4, sequence([0.5])), 3);
});

test("stepFace clamps between 1 and sides", () => {
  assert.equal(stepFace(1, 6, -1), 1);
  assert.equal(stepFace(1, 6, 1), 2);
  assert.equal(stepFace(6, 6, 1), 6);
  assert.equal(stepFace(6, 6, -1), 5);
});

test("paths use the flat preview, rolled face, and rolling clip", () => {
  assert.equal(previewPath("d8", "red"), "/art/d8/d8_flat/d8_red_08_flat.webp");
  assert.equal(previewPath("d10", "blue"), "/art/d10/d10_flat/d10_blue_10_flat.webp");
  assert.equal(previewPath("d20", "black"), "/art/d20/d20_flat/d20_black_20_flat.webp");
  assert.equal(facePath("d12", 7, "green"), "/art/d12/d12_flat/d12_green_07_flat.webp");
  assert.equal(rollPath("d4", "white"), "/art/d4/d4_roll/d4_white_rolling.webm");
});

test("absolute art URLs keep the project path", () => {
  const page = "https://ccgermaine.github.io/Mythic-Dice/background.html";
  assert.equal(
    absoluteUrl(rollPath("d4", "white"), page, "/Mythic-Dice/"),
    "https://ccgermaine.github.io/Mythic-Dice/art/d4/d4_roll/d4_white_rolling.webm",
  );
  assert.equal(
    absoluteUrl(facePath("d12", 7, "green"), page, "/Mythic-Dice/"),
    "https://ccgermaine.github.io/Mythic-Dice/art/d12/d12_flat/d12_green_07_flat.webp",
  );
  assert.equal(
    absoluteUrl(previewPath("d6", "white"), "http://localhost:5173/", "/"),
    "http://localhost:5173/art/d6/d6_flat/d6_white_06_flat.webp",
  );
  assert.equal(
    absoluteUrl("/art/d20/d20_roll/d20_white_rolling.webm", page, "/Mythic-Dice"),
    "https://ccgermaine.github.io/Mythic-Dice/art/d20/d20_roll/d20_white_rolling.webm",
  );
});

test("roll duration stays inside the open 1.5s window", () => {
  assert.equal(rollDuration(() => 0), ROLL_MS_MIN);
  assert.ok(rollDuration(() => 0.999) < ROLL_MS_MAX + 1);
  assert.ok(rollDuration(() => 0.999) < 1500);
  const spin = spinDegrees(() => 0);
  assert.ok(spin === 120 || spin === -120);
});

test("computeSpawnPoint skips occupied slots and scales with grid DPI", () => {
  const origin = { x: 0, y: 0 };
  const first = computeSpawnPoint(origin, [], DEFAULT_GRID_DPI, () => 0.5);
  assert.ok(Math.hypot(first.x, first.y) > DEFAULT_GRID_DPI);

  const second = computeSpawnPoint(origin, [first], DEFAULT_GRID_DPI, () => 0.5);
  const separation = Math.hypot(second.x - first.x, second.y - first.y);
  assert.ok(separation >= DEFAULT_GRID_DPI * 0.6);

  const smallGrid = computeSpawnPoint(origin, [], 70, () => 0.5);
  assert.ok(Math.hypot(smallGrid.x, smallGrid.y) < Math.hypot(first.x, first.y));
});

test("summarizePool counts active high die, gambits, and spent dice", () => {
  const result = summarizePool([
    { face: 8, phase: "landed", spent: false },
    { face: 5, phase: "landed", spent: false },
    { face: 2, phase: "landed", spent: false },
    { face: 10, phase: "landed", spent: true },
    { face: 12, phase: "rolling", spent: false },
  ]);
  assert.equal(result.total, 5);
  assert.equal(result.activeCount, 3);
  assert.equal(result.spentCount, 1);
  assert.equal(result.highest, 8);
  assert.equal(result.gambits, 2);
  assert.equal(result.strongGambits, 1);
});

test("scaleById falls back to medium", () => {
  assert.equal(scaleById("sm").scale, 0.65);
  assert.equal(scaleById("md").scale, 1.0);
  assert.equal(scaleById("lg").scale, 1.3);
  assert.equal(scaleById("unknown").id, "md");
});

test("selection compare ignores order", () => {
  assert.equal(sameSelection(["b", "a"], ["a", "b"]), true);
  assert.equal(sameSelection(["a"], []), false);
  assert.equal(sameSelection(undefined, []), true);
});

test("POPOVER_ORDER is ascending 3x2 and COLORS carry pigment and glow", () => {
  assert.deepEqual(POPOVER_ORDER, ["d4", "d6", "d8", "d10", "d12", "d20"]);
  for (const color of COLORS) {
    assert.ok(typeof color.pigment === "string" && color.pigment.length > 0);
    assert.ok(typeof color.glow === "string" && color.glow.startsWith("#"));
  }
});

test("sanitizePoolEntries filters invalid entries, handles non-arrays, and enforces maxLen cap", () => {
  assert.deepEqual(sanitizePoolEntries(null), []);
  assert.deepEqual(sanitizePoolEntries("not-an-array"), []);
  assert.deepEqual(
    sanitizePoolEntries([
      { die: "d8", color: "red" },
      { die: "d100", color: "red" },
      { die: "d6", color: "purple" },
      null,
      { die: "d4", color: "white", extra: "stripped" },
    ]),
    [
      { die: "d8", color: "red" },
      { die: "d4", color: "white" },
    ],
  );

  const oversized = Array.from({ length: 20 }, () => ({ die: "d6", color: "blue" }));
  assert.equal(sanitizePoolEntries(oversized).length, MAX_POOL_SIZE);
  assert.equal(sanitizePoolEntries(oversized, 3).length, 3);
});

test("formatPoolShort summarizes single and grouped dice", () => {
  assert.equal(formatPoolShort([]), "");
  assert.equal(formatPoolShort([{ die: "d8", color: "red" }, { die: "d4", color: "white" }]), "d8+d4");
  assert.equal(
    formatPoolShort([
      { die: "d8", color: "red" },
      { die: "d8", color: "blue" },
      { die: "d4", color: "white" },
    ]),
    "2d8+d4",
  );
});

test("extractTokenPortraitUrl validates CHARACTER layer and non-empty URL", () => {
  assert.equal(
    extractTokenPortraitUrl({ layer: "CHARACTER", image: { url: " https://img.test/knight.png " } }),
    "https://img.test/knight.png",
  );
  assert.equal(
    extractTokenPortraitUrl({ layer: "PROP", image: { url: "https://img.test/prop.png" } }),
    null,
  );
  assert.equal(extractTokenPortraitUrl({ layer: "CHARACTER", image: { url: "   " } }), null);
  assert.equal(extractTokenPortraitUrl({ layer: "CHARACTER" }), null);
  assert.equal(extractTokenPortraitUrl(null), null);
});

test("extractTokenPortrait distinguishes WebM/video tokens from GIF/static image tokens", () => {
  assert.deepEqual(
    extractTokenPortrait({
      layer: "CHARACTER",
      image: { url: "https://images.owlbear.rodeo/opaque-uuid-123", mime: "video/webm" },
    }),
    { url: "https://images.owlbear.rodeo/opaque-uuid-123", kind: "video" },
  );
  assert.deepEqual(
    extractTokenPortrait({
      layer: "CHARACTER",
      image: { url: "https://cdn.example/manny.webm?v=2" },
    }),
    { url: "https://cdn.example/manny.webm?v=2", kind: "video" },
  );
  assert.deepEqual(
    extractTokenPortrait({
      layer: "CHARACTER",
      image: { url: "https://images.owlbear.rodeo/opaque-gif", mime: "image/gif" },
    }),
    { url: "https://images.owlbear.rodeo/opaque-gif", kind: "image" },
  );
  assert.deepEqual(
    extractTokenPortrait({
      layer: "CHARACTER",
      image: { url: "https://cdn.example/knight.gif" },
    }),
    { url: "https://cdn.example/knight.gif", kind: "image" },
  );
  assert.equal(
    extractTokenPortrait({ layer: "PROP", image: { url: "https://cdn.example/x.webm", mime: "video/webm" } }),
    null,
  );
});

test("padBounds enforces minimum tactical span, preserves center, and pads wide clusters", () => {
  const smallToken = {
    min: { x: 100, y: 200 },
    max: { x: 250, y: 350 },
    width: 150,
    height: 150,
    center: { x: 175, y: 275 },
  };
  const paddedSmall = padBounds(smallToken, 900);
  assert.deepEqual(paddedSmall.center, { x: 175, y: 275 });
  assert.equal(paddedSmall.width, 900);
  assert.equal(paddedSmall.height, 900);
  assert.deepEqual(paddedSmall.min, { x: -275, y: -175 });
  assert.deepEqual(paddedSmall.max, { x: 625, y: 725 });

  const wideCluster = {
    min: { x: 0, y: 0 },
    max: { x: 1200, y: 400 },
    width: 1200,
    height: 400,
    center: { x: 600, y: 200 },
  };
  const paddedWide = padBounds(wideCluster, 900);
  assert.deepEqual(paddedWide.center, { x: 600, y: 200 });
  assert.equal(paddedWide.width, 1650);
  assert.equal(paddedWide.height, 900);
});

test("collectTokenDice filters by PROP layer, ownerTokenId, player, and ignores overlays", () => {
  const items = [
    {
      id: "die-1",
      layer: "PROP",
      createdUserId: "p1",
      metadata: {
        [DIE_KEY]: {
          die: "d8",
          face: 6,
          color: "red",
          phase: "landed",
          ownerTokenId: "knight-1",
          spent: false,
        },
      },
    },
    {
      id: "overlay-1",
      layer: "PROP",
      createdUserId: "p1",
      metadata: {},
    },
    {
      id: "other-player-die",
      layer: "PROP",
      createdUserId: "p2",
      metadata: {
        [DIE_KEY]: {
          die: "d6",
          face: 4,
          color: "white",
          phase: "landed",
          ownerTokenId: "knight-1",
          spent: false,
        },
      },
    },
    {
      id: "other-token-die",
      layer: "PROP",
      createdUserId: "p1",
      metadata: {
        [DIE_KEY]: {
          die: "d6",
          face: 5,
          color: "green",
          phase: "landed",
          ownerTokenId: "knight-2",
          spent: false,
        },
      },
    },
    {
      id: "bolster-low-invalid",
      layer: "PROP",
      createdUserId: "p1",
      metadata: {
        [DIE_KEY]: {
          die: "d4",
          face: 3,
          color: "white",
          phase: "landed",
          ownerTokenId: "knight-1",
          spent: true,
          bolster: true,
        },
      },
    },
  ];

  const collected = collectTokenDice(items, "knight-1", "p1");
  assert.equal(collected.length, 2);
  assert.equal(collected[0].itemId, "die-1");
  assert.equal(collected[0].sides, 8);
  assert.equal(collected[1].itemId, "bolster-low-invalid");
  assert.equal(collected[1].bolster, false);
});

test("sortTableDice orders buckets, crowns only first double, and masks rolling faces", () => {
  const dice = [
    { itemId: "spent-1", die: "d6", sides: 6, face: 6, color: "white", phase: "landed", spent: true, bolster: false },
    { itemId: "bolster-1", die: "d6", sides: 6, face: 5, color: "red", phase: "landed", spent: true, bolster: true },
    { itemId: "roll-1", die: "d12", sides: 12, face: 11, color: "blue", phase: "rolling", spent: false, bolster: false },
    { itemId: "act-b", die: "d8", sides: 8, face: 7, color: "red", phase: "landed", spent: false, bolster: false },
    { itemId: "act-a", die: "d8", sides: 8, face: 7, color: "white", phase: "landed", spent: false, bolster: false },
    { itemId: "act-low", die: "d4", sides: 4, face: 3, color: "green", phase: "landed", spent: false, bolster: false },
  ];

  const sorted = sortTableDice(dice);
  assert.deepEqual(
    sorted.map((d) => d.itemId),
    ["act-a", "act-b", "act-low", "roll-1", "bolster-1", "spent-1"],
  );

  // Doubles rule: only the first 7 gets isHighest
  assert.equal(sorted[0].isHighest, true);
  assert.equal(sorted[0].gambitTier, "standard");
  assert.equal(sorted[1].isHighest, false);
  assert.equal(sorted[1].gambitTier, "standard");

  // Non-gambit active die
  assert.equal(sorted[2].isHighest, false);
  assert.equal(sorted[2].gambitTier, null);

  // Anti-spoiler rule: rolling face is masked
  assert.equal(sorted[3].displayFace, "…");
  assert.equal(sorted[3].gambitTier, null);
  assert.equal(sorted[3].isHighest, false);

  // Bolster & spent
  assert.equal(sorted[4].displayFace, "5");
  assert.equal(sorted[4].gambitTier, null);
  assert.equal(sorted[5].displayFace, "6");

  // Strong gambit (8+)
  const strongSorted = sortTableDice([
    { itemId: "strong-1", die: "d12", sides: 12, face: 9, color: "red", phase: "landed", spent: false, bolster: false },
  ]);
  assert.equal(strongSorted[0].isHighest, true);
  assert.equal(strongSorted[0].gambitTier, "strong");
});

test("summarizePool tracks bolsterCount, totalDamage, rollingCount, and ignores <4 bolster", () => {
  const result = summarizePool([
    { face: 7, phase: "landed", spent: false },
    { face: 4, phase: "landed", spent: true, bolster: true },
    { face: 3, phase: "landed", spent: true, bolster: true }, // invalid <4 bolster
    { face: 6, phase: "landed", spent: true, bolster: false },
    { face: 12, phase: "rolling", spent: false },
  ]);
  assert.equal(result.total, 5);
  assert.equal(result.activeCount, 1);
  assert.equal(result.spentCount, 3);
  assert.equal(result.rollingCount, 1);
  assert.equal(result.bolsterCount, 1);
  assert.equal(result.highest, 7);
  assert.equal(result.totalDamage, 8);
  assert.equal(result.gambits, 1);
  assert.equal(result.strongGambits, 0);

  const empty = summarizePool([]);
  assert.equal(empty.totalDamage, 0);
  assert.equal(empty.bolsterCount, 0);
  assert.equal(empty.rollingCount, 0);
});
