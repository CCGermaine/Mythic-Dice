import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_GRID_DPI,
  ROLL_MS_MAX,
  ROLL_MS_MIN,
  absoluteUrl,
  computeSpawnPoint,
  facePath,
  previewPath,
  randomFace,
  rollDuration,
  rollPath,
  sameSelection,
  scaleById,
  spinDegrees,
  stepFace,
  summarizePool,
} from "./dice.js";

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
