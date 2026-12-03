import "./style.css";
import OBR from "@owlbear-rodeo/sdk";
import {
  isSoundEnabled,
  playRollSound,
  playTogglePreview,
  setSoundEnabled,
} from "./audio.js";
import {
  COLORS,
  DEFAULT_COLOR,
  DEFAULT_SCALE,
  MAX_POOL_SIZE,
  POPOVER_ORDER,
  SCALES,
  absoluteUrl,
  collectTokenDice,
  colorById,
  extractTokenPortrait,
  formatPoolShort,
  padBounds,
  previewPath,
  sanitizePoolEntries,
  scaleById,
  sortTableDice,
  summarizePool,
} from "./dice.js";
import {
  CLEAR_CHANNEL,
  COLOR_KEY,
  DIE_ACTION_CHANNEL,
  DIE_KEY,
  PENDING_KEY,
  PINNED_POOL_KEY,
  ROLL_CHANNEL,
  SCALE_KEY,
  SNAPSHOT_KEY,
  TOKEN_KEY,
} from "./ids.js";

const app = document.querySelector("#app");

const SOUND_ON_ICON = `
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
`;

const SOUND_OFF_ICON = `
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
`;

const SHIELD_ICON = `
  <svg id="token-shield" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3L4.5 6v5.5c0 4.7 3.2 8.7 7.5 10 4.3-1.3 7.5-5.3 7.5-10V6L12 3z" />
    <path d="M12 7v9M8.5 10.5h7" />
  </svg>
`;

const LOCATE_ICON = `
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2.2" />
    <line x1="12" y1="2" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="2" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="22" y2="12" />
  </svg>
`;

const PIN_ICON = `
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5a1 1 0 0 0 0-2h-9a1 1 0 0 0 0 2H8a1 1 0 0 1 1 1z" />
  </svg>
`;

const SWORDS_ICON = `
  <svg class="dmg-sword" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
    <path d="M13 19l6-6" />
    <path d="M16 16l4 4" />
    <path d="M19 21l2-2" />
    <path d="M9.5 17.5L21 6V3h-3L6.5 14.5" />
    <path d="M11 19l-6-6" />
    <path d="M8 16l-4 4" />
    <path d="M5 21l-2-2" />
  </svg>
`;

const CROWN_ICON = `
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path d="M3 18h18v2H3v-2zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3z" />
  </svg>
`;

const scaleButtonsHtml = SCALES.map(
  (entry) => `
    <button
      type="button"
      class="scale-btn"
      data-scale="${entry.id}"
      aria-pressed="false"
      title="Die size: ${entry.label}"
    >${entry.label}</button>
  `,
).join("");

const colorButtonsHtml = COLORS.map(
  (color, index) => `
    <button
      type="button"
      class="swatch"
      data-color="${color.id}"
      style="--swatch: ${color.swatch}"
      aria-label="${color.pigment} (${color.label})"
      aria-pressed="false"
      title="${color.pigment} · ${color.label} (${index + 1})"
    ></button>
  `,
).join("");

const dieButtonsHtml = POPOVER_ORDER.map(
  (die) => `
    <button
      type="button"
      class="die"
      data-die="${die}"
      title="Click to roll ${die} · Right-click or Shift+click to queue"
      disabled
    >
      <img alt="${die}" width="512" height="512" />
      <span class="die-label" aria-hidden="true">${die}</span>
      <span class="pool-badge" hidden></span>
    </button>
  `,
).join("");

app.innerHTML = `
  <main>
    <header class="topbar">
      <h1><span class="title-fleuron" aria-hidden="true">◆</span>Mythic Dice</h1>
      <div class="topbar-controls">
        <div class="scale-group" role="group" aria-label="Die size">${scaleButtonsHtml}</div>
        <button id="sound-toggle" type="button" class="icon-btn" aria-label="Toggle roll sound" title="Toggle roll sound"></button>
      </div>
    </header>

    <div class="knight-bar">
      <button id="attach" type="button" class="knight-attach-btn" disabled>
        <span class="knight-medallion" aria-hidden="true">
          <img id="token-avatar" alt="" hidden />
          <video id="token-video" autoplay loop muted playsinline disablepictureinpicture hidden></video>
          ${SHIELD_ICON}
        </span>
        <span class="knight-copy">
          <span id="token-label" class="knight-name">Connecting…</span>
          <span id="token-sublabel" class="knight-sub">Owlbear Rodeo</span>
        </span>
      </button>
      <button
        id="locate-token"
        type="button"
        class="icon-btn knight-locate-btn"
        aria-label="Locate attached token on map"
        title="Locate attached token on map"
        hidden
      >${LOCATE_ICON}</button>
    </div>

    <div class="pigment-row">
      <div class="color-bar" role="group" aria-label="Die color">${colorButtonsHtml}</div>
      <span id="pigment-name" class="pigment-nameplate"></span>
    </div>

    <div class="dice">${dieButtonsHtml}</div>

    <div id="pool-tray" class="pool-tray">
      <div id="pool-idle" class="pool-idle">
        <span class="pool-hint">Right-click or Shift+click to pool</span>
        <button id="roll-again" type="button" class="pool-again-btn" hidden></button>
      </div>
      <div id="pool-active" class="pool-active" hidden>
        <ul id="pool-chips" class="pool-chips" role="list" aria-label="Queued dice pool"></ul>
        <div class="pool-controls">
          <button
            id="pin-pool"
            type="button"
            class="pool-pin-btn"
            aria-pressed="false"
            title="Keep Arms — keep this pool after rolling"
          >${PIN_ICON}<span id="pin-pool-label">Keep</span></button>
          <button id="roll-pool" type="button" class="pool-roll-btn">Roll Pool</button>
          <button id="clear-pool" type="button" class="pool-clear-btn" aria-label="Clear queued pool" title="Clear pool">×</button>
        </div>
      </div>
    </div>

    <section class="table-strip" aria-labelledby="table-heading">
      <div class="table-header">
        <h2 id="table-heading" class="table-title">On the Table</h2>
        <div id="table-gambits" class="table-gambits" hidden>
          <span id="gambit-4" class="gambit-tag"></span>
          <span id="gambit-8" class="gambit-tag" hidden></span>
        </div>
      </div>
      <p id="table-empty" class="table-empty">Attach a token to roll</p>
      <ul id="table-dice" class="table-dice" role="list" aria-label="Dice on the table" hidden></ul>
      <div id="table-actions" class="table-actions" hidden>
        <span id="table-action-hint" class="table-action-hint">Select a landed die to Gambit, Bolster, or Reroll</span>
        <div id="table-action-btns" class="table-action-btns" hidden>
          <button id="act-spend" type="button" class="table-act-btn">Gambit</button>
          <button id="act-bolster" type="button" class="table-act-btn">Bolster +1</button>
          <button id="act-reroll" type="button" class="table-act-btn">↻ Reroll</button>
        </div>
      </div>
    </section>

    <div class="clear-row">
      <button id="clear-color" type="button" class="clear-btn" disabled>Clear white</button>
      <button id="clear-all" type="button" class="clear-all-btn" title="Clear all your dice on this token" disabled>All</button>
    </div>

    <p id="sr-announcer" class="visually-hidden" aria-live="polite" aria-atomic="true"></p>
  </main>
`;

const attachButton = document.querySelector("#attach");
const tokenAvatar = document.querySelector("#token-avatar");
const tokenVideo = document.querySelector("#token-video");
const tokenShield = document.querySelector("#token-shield");
const tokenLabel = document.querySelector("#token-label");
const tokenSublabel = document.querySelector("#token-sublabel");
const locateTokenButton = document.querySelector("#locate-token");
const soundToggle = document.querySelector("#sound-toggle");
const scaleButtons = [...document.querySelectorAll(".scale-btn")];
const swatches = [...document.querySelectorAll(".swatch")];
const pigmentNameEl = document.querySelector("#pigment-name");
const dieButtons = [...document.querySelectorAll(".die")];
const poolIdle = document.querySelector("#pool-idle");
const rollAgainButton = document.querySelector("#roll-again");
const poolActive = document.querySelector("#pool-active");
const poolChipsEl = document.querySelector("#pool-chips");
const pinPoolButton = document.querySelector("#pin-pool");
const pinPoolLabel = document.querySelector("#pin-pool-label");
const rollPoolButton = document.querySelector("#roll-pool");
const clearPoolButton = document.querySelector("#clear-pool");
const tableHeading = document.querySelector("#table-heading");
const tableGambitsEl = document.querySelector("#table-gambits");
const gambit4El = document.querySelector("#gambit-4");
const gambit8El = document.querySelector("#gambit-8");
const tableEmptyEl = document.querySelector("#table-empty");
const tableDiceEl = document.querySelector("#table-dice");
const tableActionsEl = document.querySelector("#table-actions");
const tableActionHint = document.querySelector("#table-action-hint");
const tableActionBtns = document.querySelector("#table-action-btns");
const actSpendButton = document.querySelector("#act-spend");
const actBolsterButton = document.querySelector("#act-bolster");
const actRerollButton = document.querySelector("#act-reroll");
const clearColorButton = document.querySelector("#clear-color");
const clearAllButton = document.querySelector("#clear-all");
const srAnnouncer = document.querySelector("#sr-announcer");

let selectedColor = DEFAULT_COLOR;
let selectedScale = DEFAULT_SCALE;
let attachedTokenId = null;
let attachedTokenFallback = null;
let attachPending = false;
let currentPlayerId = null;
let currentSelection = [];
let obrReady = false;
let canRoll = false;
let latestSceneItems = [];
let currentAvatarKey = null;
let currentAvatarPortrait = null;

// Queued pool entries: [{ die, color }]
let queuedPool = [];
let lastRolledPool = [];
let isPoolPinned = false;
let lastSyncedPinnedJson = null;

let selectedTableDieId = null;
let prevRollingCount = 0;

function announce(message) {
  if (!message) return;
  srAnnouncer.textContent = "";
  const commit = () => {
    srAnnouncer.textContent = message;
  };
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(commit);
  } else {
    setTimeout(commit, 0);
  }
}

function clearVideoPortrait() {
  tokenVideo.pause();
  tokenVideo.hidden = true;
  if (tokenVideo.hasAttribute("src")) {
    tokenVideo.removeAttribute("src");
    tokenVideo.load();
  }
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function showVideoPortrait(url) {
  tokenAvatar.hidden = true;
  tokenAvatar.removeAttribute("src");
  tokenVideo.muted = true;
  tokenVideo.src = url;
  tokenVideo.load();
  tokenVideo.hidden = false;
  tokenShield.hidden = true;
  if (!prefersReducedMotion()) {
    tokenVideo.play().catch(() => {});
  }
}

tokenAvatar.addEventListener("error", () => {
  tokenAvatar.hidden = true;
  if (currentAvatarPortrait && !currentAvatarPortrait.retriedVideo && !currentAvatarPortrait.explicitImage) {
    currentAvatarPortrait.retriedVideo = true;
    showVideoPortrait(currentAvatarPortrait.url);
    return;
  }
  tokenShield.hidden = false;
});

tokenVideo.addEventListener("error", () => {
  clearVideoPortrait();
  tokenShield.hidden = false;
});

tokenVideo.addEventListener("loadeddata", () => {
  if (prefersReducedMotion()) {
    tokenVideo.pause();
  }
});

function setKnightPortrait(token) {
  const portrait = extractTokenPortrait(token);
  if (!portrait) {
    currentAvatarKey = null;
    currentAvatarPortrait = null;
    tokenAvatar.hidden = true;
    tokenAvatar.removeAttribute("src");
    clearVideoPortrait();
    tokenShield.hidden = false;
    return;
  }

  const nextKey = `${portrait.kind}:${portrait.url}`;
  if (currentAvatarKey === nextKey) return;

  const mime = typeof token?.image?.mime === "string" ? token.image.mime.trim().toLowerCase() : "";
  currentAvatarKey = nextKey;
  currentAvatarPortrait = {
    url: portrait.url,
    explicitImage: mime.startsWith("image/"),
    retriedVideo: false,
  };

  if (portrait.kind === "video") {
    showVideoPortrait(portrait.url);
    return;
  }

  clearVideoPortrait();
  tokenAvatar.src = portrait.url;
  tokenAvatar.hidden = false;
  tokenShield.hidden = true;
}

function getSelectedCandidate() {
  if (currentSelection.length !== 1) return null;
  const selectedId = currentSelection[0];
  return (
    latestSceneItems.find(
      (item) => item.id === selectedId && item.layer === "CHARACTER",
    ) ?? null
  );
}

function getAttachedToken() {
  if (!attachedTokenId) return null;
  const fromScene = latestSceneItems.find(
    (item) => item.id === attachedTokenId && item.layer === "CHARACTER",
  );
  if (fromScene) return fromScene;
  if (latestSceneItems.length === 0 && attachedTokenFallback?.id === attachedTokenId) {
    return attachedTokenFallback;
  }
  return null;
}

function paintKnightBanner() {
  if (!obrReady) return;

  const attachedToken = getAttachedToken();
  const candidate = getSelectedCandidate();
  canRoll = Boolean(attachedToken);

  attachButton.disabled = false;
  attachButton.classList.remove("is-pending", "is-attached", "is-smart-ready");

  if (attachPending) {
    attachButton.classList.add("is-pending");
    setKnightPortrait(attachedToken);
    tokenLabel.textContent = "Click a token on map…";
    tokenSublabel.textContent = "Tap here or Esc to cancel";
    locateTokenButton.hidden = true;
    return;
  }

  if (attachedToken) {
    attachButton.classList.add("is-attached");
    setKnightPortrait(attachedToken);
    tokenLabel.textContent = attachedToken.name || "Unnamed Knight";
    tokenSublabel.textContent = "Attached · Click to switch";
    locateTokenButton.hidden = false;
    return;
  }

  locateTokenButton.hidden = true;

  if (candidate) {
    attachButton.classList.add("is-smart-ready");
    setKnightPortrait(candidate);
    tokenLabel.textContent = `Attach ${candidate.name || "Token"}`;
    tokenSublabel.textContent = "Selected on map · 1-click bind";
    return;
  }

  setKnightPortrait(null);
  tokenLabel.textContent = attachedTokenId ? "Knight not on scene" : "Attach to Token";
  tokenSublabel.textContent = "Click to pick on map";
}

function paintSoundButton() {
  const on = isSoundEnabled();
  soundToggle.innerHTML = on ? SOUND_ON_ICON : SOUND_OFF_ICON;
  soundToggle.setAttribute("aria-pressed", on ? "true" : "false");
  soundToggle.title = on ? "Roll sound: On" : "Roll sound: Muted";
}

function paintScaleButtons() {
  for (const btn of scaleButtons) {
    btn.setAttribute(
      "aria-pressed",
      btn.dataset.scale === selectedScale ? "true" : "false",
    );
  }
}

async function persistPinnedPool(entries) {
  const clean = entries ? sanitizePoolEntries(entries) : [];
  lastSyncedPinnedJson = JSON.stringify(clean);
  if (OBR.isAvailable && OBR.isReady) {
    await OBR.player.setMetadata({
      [PINNED_POOL_KEY]: clean.length > 0 ? clean : null,
    });
  }
}

function queueDie(dieId) {
  if (!canRoll) return;
  if (queuedPool.length >= MAX_POOL_SIZE) {
    if (OBR.isAvailable) {
      OBR.notification.show(`Pool limit is ${MAX_POOL_SIZE} dice.`);
    }
    return;
  }
  queuedPool.push({ die: dieId, color: selectedColor });
  paintPool();
  if (isPoolPinned) {
    persistPinnedPool(queuedPool);
  }
}

async function rollQueuedPool() {
  if (!canRoll || queuedPool.length === 0) return;
  const batch = queuedPool.map((entry) => ({ ...entry }));
  lastRolledPool = batch;
  if (!isPoolPinned) {
    queuedPool = [];
  }
  paintPool();
  await sendRoll(batch);
}

function paintPool() {
  const counts = new Map();
  for (const entry of queuedPool) {
    counts.set(entry.die, (counts.get(entry.die) ?? 0) + 1);
  }

  for (const button of dieButtons) {
    const badge = button.querySelector(".pool-badge");
    const count = counts.get(button.dataset.die) ?? 0;
    if (count > 0) {
      badge.textContent = `×${count}`;
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  if (queuedPool.length === 0) {
    poolIdle.hidden = false;
    poolActive.hidden = true;
    if (canRoll && lastRolledPool.length > 0) {
      const notation = formatPoolShort(lastRolledPool);
      rollAgainButton.textContent = `↻ Again (${notation})`;
      rollAgainButton.hidden = false;
    } else {
      rollAgainButton.hidden = true;
    }
    return;
  }

  poolIdle.hidden = true;
  poolActive.hidden = false;

  poolChipsEl.innerHTML = queuedPool
    .map((entry, idx) => {
      const color = colorById(entry.color) ?? COLORS[0];
      return `<li><button type="button" class="pool-chip" data-pool-index="${idx}" aria-label="Remove ${color.label} ${entry.die} from pool"><span class="chip-dot" style="--swatch: ${color.swatch}" aria-hidden="true"></span><span>${entry.die}</span><span aria-hidden="true" class="chip-x">×</span></button></li>`;
    })
    .join("");

  pinPoolButton.setAttribute("aria-pressed", isPoolPinned ? "true" : "false");
  pinPoolLabel.textContent = isPoolPinned ? "Pinned" : "Keep";

  rollPoolButton.disabled = !canRoll;
  rollPoolButton.textContent = isPoolPinned
    ? `Roll Arms (${queuedPool.length})`
    : `Roll Pool (${queuedPool.length})`;
}

function tableDieAriaLabel(die, colorLabel) {
  if (die.phase !== "landed") {
    return `${colorLabel} ${die.die} rolling`;
  }
  const tags = [];
  if (die.isHighest) tags.push("Highest Damage");
  if (die.gambitTier === "strong") tags.push("Strong Gambit");
  else if (die.gambitTier === "standard") tags.push("Gambit");
  if (die.bolster) tags.push("Bolster +1");
  else if (die.spent) tags.push("Gambit");
  const suffix = tags.length > 0 ? `, ${tags.join(", ")}` : "";
  return `${colorLabel} ${die.die} showing ${die.displayFace}${suffix}`;
}

function paintTableSummary() {
  if (!canRoll || !attachedTokenId) {
    selectedTableDieId = null;
    prevRollingCount = 0;
    clearColorButton.disabled = true;
    clearAllButton.disabled = true;
    clearColorButton.textContent = `Clear ${selectedColor}`;
    clearAllButton.textContent = "All";

    tableHeading.classList.remove("has-dmg");
    tableHeading.textContent = "On the Table";
    tableGambitsEl.hidden = true;
    tableEmptyEl.textContent = "Attach a token to roll";
    tableEmptyEl.hidden = false;
    tableDiceEl.hidden = true;
    tableDiceEl.innerHTML = "";
    tableActionsEl.hidden = true;
    return;
  }

  const myTokenDice = collectTokenDice(latestSceneItems, attachedTokenId, currentPlayerId);
  const colorCount = myTokenDice.filter((die) => die.color === selectedColor).length;
  const allCount = myTokenDice.length;

  clearColorButton.disabled = colorCount === 0;
  clearColorButton.textContent =
    colorCount > 0 ? `Clear ${selectedColor} (${colorCount})` : `Clear ${selectedColor}`;
  clearAllButton.disabled = allCount === 0;
  clearAllButton.textContent = allCount > 0 ? `All (${allCount})` : "All";

  if (allCount === 0) {
    selectedTableDieId = null;
    prevRollingCount = 0;
    tableHeading.classList.remove("has-dmg");
    tableHeading.textContent = "On the Table";
    tableGambitsEl.hidden = true;
    tableEmptyEl.textContent = "Roll dice onto the map";
    tableEmptyEl.hidden = false;
    tableDiceEl.hidden = true;
    tableDiceEl.innerHTML = "";
    tableActionsEl.hidden = true;
    return;
  }

  const summary = summarizePool(myTokenDice);

  if (prevRollingCount > 0 && summary.rollingCount === 0 && summary.activeCount > 0) {
    const gambitWord = summary.gambits === 1 ? "Gambit" : "Gambits";
    announce(`Landed: Damage ${summary.totalDamage}, ${summary.gambits} ${gambitWord}.`);
  }
  prevRollingCount = summary.rollingCount;

  if (summary.totalDamage > 0) {
    tableHeading.classList.add("has-dmg");
    if (summary.bolsterCount > 0) {
      tableHeading.innerHTML = `${SWORDS_ICON}DMG <strong class="dmg-val">${summary.totalDamage}</strong> <span class="dmg-breakdown">(${summary.highest}+${summary.bolsterCount})</span>`;
    } else {
      tableHeading.innerHTML = `${SWORDS_ICON}DMG <strong class="dmg-val">${summary.highest}</strong>`;
    }
  } else if (summary.rollingCount > 0) {
    tableHeading.classList.remove("has-dmg");
    tableHeading.textContent = `Rolling ${summary.rollingCount}…`;
  } else if (summary.spentCount > 0) {
    tableHeading.classList.remove("has-dmg");
    tableHeading.textContent = `All Gambit (${summary.spentCount})`;
  } else {
    tableHeading.classList.remove("has-dmg");
    tableHeading.textContent = "On the Table";
  }

  tableGambitsEl.hidden = false;
  gambit4El.textContent = `◆ 4+: ${summary.gambits}`;
  gambit4El.classList.toggle("is-active", summary.gambits > 0);
  gambit8El.hidden = summary.strongGambits === 0;
  gambit8El.textContent = `✦ 8+: ${summary.strongGambits}`;
  gambit8El.classList.toggle("is-strong", summary.strongGambits > 0);

  const sorted = sortTableDice(myTokenDice);
  const selectedDie =
    sorted.find((die) => die.itemId === selectedTableDieId && die.phase === "landed") ?? null;
  if (!selectedDie) {
    selectedTableDieId = null;
  }

  tableEmptyEl.hidden = true;
  tableDiceEl.hidden = false;
  tableDiceEl.innerHTML = sorted
    .map((die) => {
      const color = colorById(die.color) ?? COLORS[0];
      const isRolling = die.phase !== "landed";
      const isSelected = selectedDie?.itemId === die.itemId;
      const classes = ["table-die-pill"];
      if (isRolling) classes.push("is-rolling");
      if (die.isHighest) classes.push("is-highest");
      if (die.gambitTier === "strong") classes.push("is-strong-gambit");
      else if (die.gambitTier === "standard") classes.push("is-gambit");
      if (die.bolster) classes.push("is-bolster");
      else if (die.spent) classes.push("is-spent");

      let emblem = "";
      if (die.isHighest) {
        emblem = `<span class="pill-emblem is-crown" aria-hidden="true">${CROWN_ICON}</span>`;
      } else if (die.gambitTier === "strong") {
        emblem = `<span class="pill-emblem is-strong" aria-hidden="true">✦</span>`;
      } else if (die.gambitTier === "standard") {
        emblem = `<span class="pill-emblem is-gambit" aria-hidden="true">◆</span>`;
      } else if (die.bolster) {
        emblem = `<span class="pill-emblem is-bolster" aria-hidden="true">+1</span>`;
      }

      return `<li><button type="button" class="${classes.join(" ")}" data-item-id="${die.itemId}" aria-pressed="${isSelected ? "true" : "false"}" aria-label="${tableDieAriaLabel(die, color.label)}"${isRolling ? " disabled" : ""}><span class="pill-dot" style="--swatch: ${color.swatch}" aria-hidden="true"></span><span class="pill-type">${die.die}</span><span class="pill-face">${die.displayFace}</span>${emblem}</button></li>`;
    })
    .join("");

  tableActionsEl.hidden = false;
  if (!selectedDie) {
    tableActionHint.hidden = false;
    tableActionBtns.hidden = true;
    return;
  }

  tableActionHint.hidden = true;
  tableActionBtns.hidden = false;
  actSpendButton.textContent = selectedDie.spent ? "Restore" : "Gambit";

  const canBolster = selectedDie.bolster || selectedDie.face >= 4;
  actBolsterButton.textContent = selectedDie.bolster ? "Unbolster" : "Bolster +1";
  actBolsterButton.disabled = !canBolster;
  actBolsterButton.title = canBolster
    ? selectedDie.bolster
      ? "Restore bolstered die"
      : "Gambit a 4+ die for +1 Damage"
    : "4+ needed";
}

function paintDice() {
  const activeColor = colorById(selectedColor) ?? COLORS[0];
  document.documentElement.style.setProperty("--pigment-glow", activeColor.glow);
  pigmentNameEl.textContent = `${activeColor.pigment} · ${activeColor.label}`;

  for (const swatch of swatches) {
    swatch.setAttribute(
      "aria-pressed",
      swatch.dataset.color === selectedColor ? "true" : "false",
    );
  }
  for (const button of dieButtons) {
    const img = button.querySelector("img");
    const nextSrc = absoluteUrl(previewPath(button.dataset.die, selectedColor));
    if (img.src !== nextSrc) {
      img.src = nextSrc;
    }
    img.alt = `${selectedColor} ${button.dataset.die}`;
    button.disabled = !canRoll;
  }
  paintScaleButtons();
  paintPool();
  paintTableSummary();
}

function preloadOtherColorPreviews() {
  const run = () => {
    for (const color of COLORS) {
      if (color.id === selectedColor) continue;
      for (const die of POPOVER_ORDER) {
        const img = new Image();
        img.decoding = "async";
        img.src = absoluteUrl(previewPath(die, color.id));
      }
    }
  };
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(run, { timeout: 1500 });
  } else {
    setTimeout(run, 400);
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.dataset.mode = theme?.mode === "DARK" ? "DARK" : "LIGHT";
}

let renderGeneration = 0;

async function render(player) {
  const generation = ++renderGeneration;
  attachPending = Boolean(player.metadata?.[PENDING_KEY]);
  attachedTokenId = player.metadata?.[TOKEN_KEY] ?? null;
  if (Array.isArray(player.selection)) {
    currentSelection = player.selection;
  }

  const savedColor = player.metadata?.[COLOR_KEY];
  if (colorById(savedColor)) {
    selectedColor = savedColor;
  }

  const savedScale = player.metadata?.[SCALE_KEY];
  if (savedScale && scaleById(savedScale).id === savedScale) {
    selectedScale = savedScale;
  }

  const incomingPinned = sanitizePoolEntries(player.metadata?.[PINNED_POOL_KEY]);
  const incomingJson = JSON.stringify(incomingPinned);
  if (incomingJson !== lastSyncedPinnedJson) {
    lastSyncedPinnedJson = incomingJson;
    if (incomingPinned.length > 0) {
      queuedPool = incomingPinned;
      isPoolPinned = true;
    } else if (isPoolPinned) {
      isPoolPinned = false;
    }
  }

  if (!attachedTokenId) {
    attachedTokenFallback = null;
  } else {
    const inCache = latestSceneItems.find(
      (item) => item.id === attachedTokenId && item.layer === "CHARACTER",
    );
    if (inCache) {
      attachedTokenFallback = inCache;
    } else if (await OBR.scene.isReady()) {
      const items = await OBR.scene.items.getItems([attachedTokenId]);
      if (generation !== renderGeneration) return;
      attachedTokenFallback = items[0]?.layer === "CHARACTER" ? items[0] : null;
    } else {
      attachedTokenFallback = null;
    }
  }

  paintKnightBanner();
  paintDice();
}

async function sendRoll(entries) {
  if (!canRoll || !OBR.isAvailable || entries.length === 0) return;
  playRollSound(entries.length);
  await OBR.broadcast.sendMessage(
    ROLL_CHANNEL,
    { dice: entries },
    { destination: "LOCAL" },
  );
}

soundToggle.addEventListener("click", () => {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  paintSoundButton();
  if (next) playTogglePreview();
});

for (const btn of scaleButtons) {
  btn.addEventListener("click", async () => {
    selectedScale = btn.dataset.scale;
    paintScaleButtons();
    if (OBR.isAvailable && OBR.isReady) {
      await OBR.player.setMetadata({ [SCALE_KEY]: selectedScale });
    }
  });
}

for (const swatch of swatches) {
  swatch.addEventListener("click", async () => {
    selectedColor = swatch.dataset.color;
    paintDice();
    if (OBR.isAvailable && OBR.isReady) {
      await OBR.player.setMetadata({ [COLOR_KEY]: selectedColor });
    }
  });
}

for (const button of dieButtons) {
  button.addEventListener("click", async (event) => {
    if (!canRoll || !OBR.isAvailable) return;
    if (event.shiftKey) {
      queueDie(button.dataset.die);
      return;
    }
    const entry = { die: button.dataset.die, color: selectedColor };
    lastRolledPool = [entry];
    button.classList.remove("is-pop");
    void button.offsetWidth;
    button.classList.add("is-pop");
    paintPool();
    await sendRoll([entry]);
  });

  button.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    queueDie(button.dataset.die);
  });
}

rollAgainButton.addEventListener("click", async () => {
  if (!canRoll || lastRolledPool.length === 0) return;
  await sendRoll(lastRolledPool.map((entry) => ({ ...entry })));
});

poolChipsEl.addEventListener("click", async (event) => {
  const chip = event.target.closest(".pool-chip");
  if (!chip) return;
  const idx = Number(chip.dataset.poolIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= queuedPool.length) return;
  queuedPool.splice(idx, 1);
  if (queuedPool.length === 0 && isPoolPinned) {
    isPoolPinned = false;
    await persistPinnedPool(null);
  } else if (isPoolPinned) {
    await persistPinnedPool(queuedPool);
  }
  paintPool();
});

pinPoolButton.addEventListener("click", async () => {
  if (queuedPool.length === 0) return;
  isPoolPinned = !isPoolPinned;
  paintPool();
  await persistPinnedPool(isPoolPinned ? queuedPool : null);
});

rollPoolButton.addEventListener("click", async () => {
  await rollQueuedPool();
});

clearPoolButton.addEventListener("click", async () => {
  const wasPinned = isPoolPinned;
  queuedPool = [];
  isPoolPinned = false;
  paintPool();
  if (wasPinned) {
    await persistPinnedPool(null);
  }
});

attachButton.addEventListener("click", async () => {
  if (!OBR.isAvailable) return;

  if (attachPending) {
    await OBR.player.setMetadata({
      [PENDING_KEY]: false,
      [SNAPSHOT_KEY]: [],
    });
    return;
  }

  if (!canRoll) {
    const candidate = getSelectedCandidate();
    if (candidate) {
      await OBR.player.setMetadata({
        [TOKEN_KEY]: candidate.id,
        [PENDING_KEY]: false,
        [SNAPSHOT_KEY]: [],
      });
      OBR.notification.show(`Attached to ${candidate.name || "token"}`);
      return;
    }
  }

  const selection = (await OBR.player.getSelection()) ?? [];
  await OBR.player.setMetadata({
    [PENDING_KEY]: true,
    [SNAPSHOT_KEY]: selection,
  });
  await OBR.player.deselect();
});

locateTokenButton.addEventListener("click", async () => {
  if (!canRoll || !attachedTokenId || !OBR.isAvailable) return;
  if (!(await OBR.scene.isReady())) return;

  const myTokenDice = collectTokenDice(latestSceneItems, attachedTokenId, currentPlayerId);
  const ids = [attachedTokenId, ...myTokenDice.map((die) => die.itemId)];
  const [rawBounds, gridDpi] = await Promise.all([
    OBR.scene.items.getItemBounds(ids),
    OBR.scene.grid.getDpi(),
  ]);
  await OBR.player.select([attachedTokenId]);
  await OBR.viewport.animateToBounds(padBounds(rawBounds, gridDpi * 6));
});

async function sendDieAction(action, itemId) {
  if (!itemId || !OBR.isAvailable) return;
  await OBR.broadcast.sendMessage(
    DIE_ACTION_CHANNEL,
    { action, itemId },
    { destination: "LOCAL" },
  );
}

tableDiceEl.addEventListener("click", (event) => {
  const pill = event.target.closest(".table-die-pill");
  if (!pill || pill.disabled) return;
  const id = pill.dataset.itemId;
  selectedTableDieId = selectedTableDieId === id ? null : id;
  paintTableSummary();
});

actSpendButton.addEventListener("click", async () => {
  if (!selectedTableDieId) return;
  const restoring = actSpendButton.textContent === "Restore";
  await sendDieAction("spend", selectedTableDieId);
  announce(restoring ? "Die restored to active." : "Die marked Gambit.");
});

actBolsterButton.addEventListener("click", async () => {
  if (!selectedTableDieId || actBolsterButton.disabled) return;
  const unbolstering = actBolsterButton.textContent === "Unbolster";
  await sendDieAction("bolster", selectedTableDieId);
  announce(unbolstering ? "Bolster removed." : "Bolster +1 Damage applied.");
});

actRerollButton.addEventListener("click", async () => {
  if (!selectedTableDieId) return;
  const targetId = selectedTableDieId;
  selectedTableDieId = null;
  paintTableSummary();
  playRollSound(1);
  await sendDieAction("reroll", targetId);
});

clearColorButton.addEventListener("click", async () => {
  if (!canRoll || !OBR.isAvailable) return;
  await OBR.broadcast.sendMessage(
    CLEAR_CHANNEL,
    { color: selectedColor },
    { destination: "LOCAL" },
  );
});

clearAllButton.addEventListener("click", async () => {
  if (!canRoll || !OBR.isAvailable) return;
  await OBR.broadcast.sendMessage(
    CLEAR_CHANNEL,
    { all: true },
    { destination: "LOCAL" },
  );
});

window.addEventListener("keydown", async (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key >= "1" && event.key <= String(COLORS.length)) {
    const color = COLORS[Number(event.key) - 1];
    if (color) {
      selectedColor = color.id;
      paintDice();
      if (OBR.isAvailable && OBR.isReady) {
        await OBR.player.setMetadata({ [COLOR_KEY]: selectedColor });
      }
    }
    return;
  }

  if (event.key === "Backspace" || event.key === "Delete") {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (queuedPool.length > 0) {
      event.preventDefault();
      queuedPool.pop();
      if (queuedPool.length === 0 && isPoolPinned) {
        isPoolPinned = false;
        await persistPinnedPool(null);
      } else if (isPoolPinned) {
        await persistPinnedPool(queuedPool);
      }
      paintPool();
    }
    return;
  }

  if (event.key === "Escape") {
    if (selectedTableDieId) {
      selectedTableDieId = null;
      paintTableSummary();
    } else if (queuedPool.length > 0 && !isPoolPinned) {
      queuedPool = [];
      paintPool();
    } else if (attachPending && OBR.isAvailable) {
      await OBR.player.setMetadata({ [PENDING_KEY]: false, [SNAPSHOT_KEY]: [] });
    }
    return;
  }

  if (event.key === " " && canRoll && document.activeElement === document.body) {
    event.preventDefault();
    if (queuedPool.length > 0) {
      await rollQueuedPool();
    } else if (lastRolledPool.length > 0) {
      await sendRoll(lastRolledPool.map((entry) => ({ ...entry })));
    }
  }
});

paintSoundButton();
paintDice();

OBR.onReady(async () => {
  obrReady = true;
  applyTheme(await OBR.theme.getTheme());
  OBR.theme.onChange(applyTheme);

  const [playerId, metadata, selection, sceneReady] = await Promise.all([
    OBR.player.getId(),
    OBR.player.getMetadata(),
    OBR.player.getSelection(),
    OBR.scene.isReady(),
  ]);
  currentPlayerId = playerId;
  currentSelection = selection ?? [];

  if (sceneReady) {
    latestSceneItems = await OBR.scene.items.getItems();
  }

  let unsubscribeScene = null;
  const watchScene = async () => {
    if (unsubscribeScene) return;
    unsubscribeScene = OBR.scene.items.onChange((items) => {
      latestSceneItems = items;
      paintKnightBanner();
      paintDice();
    });
    latestSceneItems = await OBR.scene.items.getItems();
    paintKnightBanner();
    paintDice();
  };

  if (sceneReady) watchScene();
  OBR.scene.onReadyChange((ready) => {
    if (ready) {
      watchScene();
    } else {
      latestSceneItems = [];
      attachedTokenFallback = null;
      if (unsubscribeScene) {
        unsubscribeScene();
        unsubscribeScene = null;
      }
      paintKnightBanner();
      paintDice();
    }
  });

  await render({ metadata, selection: currentSelection });
  OBR.player.onChange(render);
  preloadOtherColorPreviews();
});
