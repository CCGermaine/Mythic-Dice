import { DIE_KEY } from "./ids.js";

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
export const MAX_POOL_SIZE = 12;

export const DICE = [
  { id: "d4", sides: 4 },
  { id: "d6", sides: 6 },
  { id: "d8", sides: 8 },
  { id: "d10", sides: 10 },
  { id: "d12", sides: 12 },
  { id: "d20", sides: 20 },
];

// Ascending 3x2 grid order: d4, d6, d8 / d10, d12, d20.
export const POPOVER_ORDER = ["d4", "d6", "d8", "d10", "d12", "d20"];

// Swatches are sampled from the high-face art, so the bar matches the dice.
export const COLORS = [
  { id: "white", label: "White", pigment: "Ivory", swatch: "#BBBBBB", glow: "#d6d1c4" },
  { id: "red", label: "Red", pigment: "Crimson", swatch: "#E46C6C", glow: "#d95b5b" },
  { id: "blue", label: "Blue", pigment: "Seer's Teal", swatch: "#1B9393", glow: "#22a3a3" },
  { id: "green", label: "Green", pigment: "Viridian", swatch: "#1B931B", glow: "#2ea043" },
  { id: "black", label: "Black", pigment: "Onyx", swatch: "#444444", glow: "#8c877e" },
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
 * Validate and cap persisted pool entries to protect Owlbear's 16 KB metadata budget.
 */
export function sanitizePoolEntries(entries, maxLen = MAX_POOL_SIZE) {
  if (!Array.isArray(entries)) return [];
  const cap = Math.max(0, Number.isFinite(maxLen) ? Math.floor(maxLen) : MAX_POOL_SIZE);
  const clean = [];
  for (const entry of entries) {
    if (clean.length >= cap) break;
    const spec = dieById(entry?.die);
    const color = colorById(entry?.color);
    if (!spec || !color) continue;
    clean.push({ die: spec.id, color: color.id });
  }
  return clean;
}

/**
 * Compact notation for a rolled pool (e.g. "d8+d4" or "2d8+d4").
 */
export function formatPoolShort(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return "";
  const counts = new Map();
  for (const entry of entries) {
    if (!entry?.die) continue;
    counts.set(entry.die, (counts.get(entry.die) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([die, count]) => (count > 1 ? `${count}${die}` : die))
    .join("+");
}

const VIDEO_URL_RE = /\.(?:webm|mp4|m4v|ogv)(?:[?#]|$)/i;

/**
 * Extract a trimmed portrait URL for CHARACTER tokens, returning null otherwise.
 */
export function extractTokenPortraitUrl(token) {
  if (token?.layer !== "CHARACTER") return null;
  if (typeof token?.image?.url !== "string") return null;
  const trimmed = token.image.url.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Extract portrait URL and media kind ("video" for WebM/MP4/etc., "image" for PNG/WebP/GIF)
 * for CHARACTER tokens so animated video tokens render via <video> and GIF/images via <img>.
 */
export function extractTokenPortrait(token) {
  const url = extractTokenPortraitUrl(token);
  if (!url) return null;

  const mime = typeof token?.image?.mime === "string" ? token.image.mime.trim().toLowerCase() : "";
  const isVideo = mime.startsWith("video/") || (!mime.startsWith("image/") && VIDEO_URL_RE.test(url));
  return { url, kind: isVideo ? "video" : "image" };
}

/**
 * Expand an Owlbear BoundingBox to at least a tactical minSpan view around its center,
 * preventing extreme zoom on a lone 1-square token while framing surrounding dice rings.
 */
export function padBounds(bounds, minSpan = DEFAULT_GRID_DPI * 6) {
  const span = Number.isFinite(minSpan) && minSpan > 0 ? minSpan : DEFAULT_GRID_DPI * 6;
  const width = Number.isFinite(bounds?.width)
    ? bounds.width
    : Math.max(0, (bounds?.max?.x ?? 0) - (bounds?.min?.x ?? 0));
  const height = Number.isFinite(bounds?.height)
    ? bounds.height
    : Math.max(0, (bounds?.max?.y ?? 0) - (bounds?.min?.y ?? 0));
  const cx = Number.isFinite(bounds?.center?.x)
    ? bounds.center.x
    : ((bounds?.min?.x ?? 0) + (bounds?.max?.x ?? 0)) / 2;
  const cy = Number.isFinite(bounds?.center?.y)
    ? bounds.center.y
    : ((bounds?.min?.y ?? 0) + (bounds?.max?.y ?? 0)) / 2;

  const halfW = Math.max(span / 2, width / 2 + span * 0.25);
  const halfH = Math.max(span / 2, height / 2 + span * 0.25);

  return {
    min: { x: cx - halfW, y: cy - halfH },
    max: { x: cx + halfW, y: cy + halfH },
    width: halfW * 2,
    height: halfH * 2,
    center: { x: cx, y: cy },
  };
}

/**
 * Collect and normalize all Mythic Dice props owned by the attached token & player.
 */
export function collectTokenDice(sceneItems, attachedTokenId, currentPlayerId) {
  if (!Array.isArray(sceneItems) || !attachedTokenId) return [];
  const collected = [];

  for (const item of sceneItems) {
    if (item?.layer !== "PROP") continue;
    const meta = item.metadata?.[DIE_KEY];
    if (!meta || meta.ownerTokenId !== attachedTokenId) continue;
    if (currentPlayerId && item.createdUserId && item.createdUserId !== currentPlayerId) {
      continue;
    }

    const spec = dieById(meta.die);
    const color = colorById(meta.color);
    if (!spec || !color) continue;

    const face = Number(meta.face) || 1;
    const spent = Boolean(meta.spent);

    collected.push({
      itemId: item.id,
      die: spec.id,
      sides: spec.sides,
      face,
      color: color.id,
      phase: meta.phase === "landed" ? "landed" : "rolling",
      spent,
      bolster: Boolean(spent && meta.bolster && face >= 4),
    });
  }

  return collected;
}

function tableDieBucket(die) {
  if (die.phase !== "landed") return 1;
  if (!die.spent) return 0;
  if (die.bolster) return 2;
  return 3;
}

/**
 * Sort table dice into Active -> Rolling -> Bolstered -> Spent buckets,
 * crown only the single highest active die, and mask rolling faces to prevent spoilers.
 */
export function sortTableDice(tokenDice) {
  if (!Array.isArray(tokenDice)) return [];

  const sorted = [...tokenDice].sort((a, b) => {
    const bucketDiff = tableDieBucket(a) - tableDieBucket(b);
    if (bucketDiff !== 0) return bucketDiff;

    const bucket = tableDieBucket(a);
    if (bucket !== 1) {
      const faceDiff = b.face - a.face;
      if (faceDiff !== 0) return faceDiff;
    }

    const sidesDiff = b.sides - a.sides;
    if (sidesDiff !== 0) return sidesDiff;

    return String(a.itemId).localeCompare(String(b.itemId));
  });

  let highestAssigned = false;

  return sorted.map((die) => {
    const isActiveLanded = die.phase === "landed" && !die.spent;
    const isHighest = isActiveLanded && !highestAssigned;
    if (isHighest) highestAssigned = true;

    let gambitTier = null;
    if (isActiveLanded) {
      if (die.face >= 8) gambitTier = "strong";
      else if (die.face >= 4) gambitTier = "standard";
    }

    return {
      ...die,
      isHighest,
      displayFace: die.phase === "landed" ? String(die.face) : "…",
      gambitTier,
    };
  });
}

/**
 * Summarize landed dice for Mythic Bastionland combat pools:
 * highest active face = Damage, active 4+ = Gambits, active 8+ = Strong Gambits,
 * plus Bolster (+1 DMG) and rolling counts.
 */
export function summarizePool(diceMetadata) {
  let total = 0;
  let activeCount = 0;
  let spentCount = 0;
  let rollingCount = 0;
  let bolsterCount = 0;
  let highest = 0;
  let gambits = 0;
  let strongGambits = 0;

  for (const die of diceMetadata) {
    if (!die) continue;
    total++;
    const face = Number(die.face) || 0;
    if (die.spent) {
      spentCount++;
      if (die.bolster && face >= 4) {
        bolsterCount++;
      }
      continue;
    }
    if (die.phase !== "landed") {
      rollingCount++;
      continue;
    }
    activeCount++;
    if (face > highest) highest = face;
    if (face >= 4) gambits++;
    if (face >= 8) strongGambits++;
  }

  return {
    total,
    activeCount,
    spentCount,
    rollingCount,
    bolsterCount,
    highest,
    totalDamage: highest + bolsterCount,
    gambits,
    strongGambits,
  };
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
