export const DIE_SIZE = 512;
export const DEFAULT_GRID_DPI = 150;
// Rolls land as image items. The roll clip plays, then the same item
// becomes a static face. Colors are white, red, blue, green, and black.
// The blue art is the teal pigment in the files.
export const ROLL_MS_MIN = 650;
export const ROLL_MS_MAX = 1450;
export const DEFAULT_COLOR = "white";
export const DEFAULT_SCALE = "md";
export const SPENT_SCALE_FACTOR = 0.78;

export const DICE = [
  { id: "d4", sides: 4 },
  { id: "d6", sides: 6 },
  { id: "d8", sides: 8 },
  { id: "d10", sides: 10 },
  { id: "d12", sides: 12 },
  { id: "d20", sides: 20 },
];

// Grid order from the popover reference: two columns, top to bottom.
export const POPOVER_ORDER = ["d4", "d10", "d6", "d12", "d8", "d20"];

// Swatches are sampled from the high-face art, so the bar matches the dice.
export const COLORS = [
  { id: "white", label: "White", swatch: "#BBBBBB" },
  { id: "red", label: "Red", swatch: "#E46C6C" },
  { id: "blue", label: "Blue", swatch: "#1B9393" },
  { id: "green", label: "Green", swatch: "#1B931B" },
  { id: "black", label: "Black", swatch: "#444444" },
];

export const SCALES = [
  { id: "sm", label: "S", scale: 0.65 },
  { id: "md", label: "M", scale: 1.0 },
  { id: "lg", label: "L", scale: 1.3 },
];

export function dieById(id) {
  return DICE.find((die) => die.id === id);
}

export function colorById(id) {
  return COLORS.find((color) => color.id === id);
}

export function scaleById(id) {
  return SCALES.find((entry) => entry.id === id) ?? SCALES[1];
}

export function padFace(face) {
  return String(face).padStart(2, "0");
}

export function facePath(die, face, color) {
  return `/art/${die}/${die}_flat/${die}_${color}_${padFace(face)}_flat.webp`;
}

export function rollPath(die, color) {
  return `/art/${die}/${die}_roll/${die}_${color}_rolling.webm`;
}

export function previewPath(die, color) {
  const spec = dieById(die);
  return facePath(die, spec.sides, color);
}

export function randomFace(sides, random = Math.random) {
  return 1 + Math.floor(random() * sides);
}

export function stepFace(face, sides, delta) {
  return Math.min(sides, Math.max(1, face + delta));
}

export function rollDuration(random = Math.random) {
  return ROLL_MS_MIN + random() * (ROLL_MS_MAX - ROLL_MS_MIN);
}

export function spinDegrees(random = Math.random) {
  const magnitude = 120 + random() * 240;
  return random() < 0.5 ? -magnitude : magnitude;
}

/**
 * Pick the first open slot in concentric rings around tokenPos, scaled to the
 * scene's grid DPI so dice never crowd the token or overlap remaining dice.
 */
export function computeSpawnPoint(
  tokenPos,
  occupiedPoints = [],
  gridDpi = DEFAULT_GRID_DPI,
  random = Math.random,
) {
  const dpi = Number.isFinite(gridDpi) && gridDpi > 0 ? gridDpi : DEFAULT_GRID_DPI;
  const baseRadius = dpi * 1.15;
  const ringStep = dpi * 0.85;
  const minClearanceSq = (dpi * 0.62) ** 2;

  for (let ring = 0; ring < 8; ring++) {
    const slots = 8 + ring * 4;
    const radius = baseRadius + ring * ringStep;
    const jitterDeg = Math.max(6, 16 - ring * 3);

    for (let slot = 0; slot < slots; slot++) {
      const slotAngle = (slot / slots) * Math.PI * 2;
      const cx = tokenPos.x + Math.cos(slotAngle) * radius;
      const cy = tokenPos.y + Math.sin(slotAngle) * radius;

      const blocked = occupiedPoints.some((pt) => {
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        return dx * dx + dy * dy < minClearanceSq;
      });
      if (blocked) continue;

      const jitterRad = (random() - 0.5) * ((jitterDeg / 180) * Math.PI);
      const angle = slotAngle + jitterRad;
      return {
        x: tokenPos.x + Math.cos(angle) * radius,
        y: tokenPos.y + Math.sin(angle) * radius,
      };
    }
  }

  const fallbackAngle = random() * Math.PI * 2;
  const fallbackRadius = baseRadius + 8 * ringStep;
  return {
    x: tokenPos.x + Math.cos(fallbackAngle) * fallbackRadius,
    y: tokenPos.y + Math.sin(fallbackAngle) * fallbackRadius,
  };
}

/**
 * Summarize landed dice for Mythic Bastionland combat pools:
 * highest active face = Damage, active 4+ = Gambits, active 8+ = Strong Gambits.
 */
export function summarizePool(diceMetadata) {
  let total = 0;
  let activeCount = 0;
  let spentCount = 0;
  let highest = 0;
  let gambits = 0;
  let strongGambits = 0;

  for (const die of diceMetadata) {
    if (!die) continue;
    total++;
    if (die.spent) {
      spentCount++;
      continue;
    }
    if (die.phase !== "landed") continue;
    activeCount++;
    const face = Number(die.face) || 0;
    if (face > highest) highest = face;
    if (face >= 4) gambits++;
    if (face >= 8) strongGambits++;
  }

  return { total, activeCount, spentCount, highest, gambits, strongGambits };
}

function extensionBase(pageHref, basePath) {
  const env = import.meta.env;
  const base = basePath ?? (env && env.BASE_URL ? env.BASE_URL : "/");
  const withSlash = base.endsWith("/") ? base : `${base}/`;
  const page = pageHref ?? globalThis.location?.href ?? "http://localhost/";
  return new URL(withSlash, page);
}

// A leading slash is the die path, not the domain root. Scene items store
// the absolute result, and other players fetch it from Owlbear.
export function absoluteUrl(path, pageHref, basePath) {
  const relative = String(path).replace(/^\/+/, "");
  return new URL(relative, extensionBase(pageHref, basePath)).href;
}

export function sameSelection(a, b) {
  const left = [...(a ?? [])].sort();
  const right = [...(b ?? [])].sort();
  if (left.length !== right.length) return false;
  return left.every((id, index) => id === right[index]);
}
