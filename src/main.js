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
  POPOVER_ORDER,
  SCALES,
  absoluteUrl,
  collectTokenDice,
  colorById,
  extractTokenPortraitUrl,
  padBounds,
  previewPath,
  scaleById,
  summarizePool,
} from "./dice.js";
import {
  CLEAR_CHANNEL,
  COLOR_KEY,
  DIE_KEY,
  PENDING_KEY,
  ROLL_CHANNEL,
  SCALE_KEY,
  SNAPSHOT_KEY,
  TOKEN_KEY,
} from "./ids.js";

const app = document.querySelector("#app");

const SOUND_ON_ICON = `
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
`;

const SOUND_OFF_ICON = `
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
`;

const SHIELD_ICON = `
  <svg id="token-shield" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3L4.5 6v5.5c0 4.7 3.2 8.7 7.5 10 4.3-1.3 7.5-5.3 7.5-10V6L12 3z" />
    <path d="M12 7v9M8.5 10.5h7" />
  </svg>
`;

const LOCATE_ICON = `
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2.2" />
    <line x1="12" y1="2" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="2" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="22" y2="12" />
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

    <div id="pool-bar" class="pool-bar" hidden>
      <button id="roll-pool" type="button" class="pool-roll-btn">Roll Pool</button>
      <button id="clear-pool" type="button" class="pool-clear-btn" aria-label="Clear queued pool" title="Clear queue">×</button>
    </div>

    <p id="readout" class="readout" aria-live="polite">Right-click dice to queue a pool</p>

    <div class="clear-row">
      <button id="clear-color" type="button" class="clear-btn" disabled>Clear white</button>
      <button id="clear-all" type="button" class="clear-all-btn" title="Clear all your dice on this token" disabled>All</button>
    </div>
  </main>
`;

const attachButton = document.querySelector("#attach");
const tokenAvatar = document.querySelector("#token-avatar");
const tokenShield = document.querySelector("#token-shield");
const tokenLabel = document.querySelector("#token-label");
const tokenSublabel = document.querySelector("#token-sublabel");
const locateTokenButton = document.querySelector("#locate-token");
const soundToggle = document.querySelector("#sound-toggle");
const scaleButtons = [...document.querySelectorAll(".scale-btn")];
const swatches = [...document.querySelectorAll(".swatch")];
const pigmentNameEl = document.querySelector("#pigment-name");
const dieButtons = [...document.querySelectorAll(".die")];
const poolBar = document.querySelector("#pool-bar");
const rollPoolButton = document.querySelector("#roll-pool");
const clearPoolButton = document.querySelector("#clear-pool");
const readoutEl = document.querySelector("#readout");
const clearColorButton = document.querySelector("#clear-color");
const clearAllButton = document.querySelector("#clear-all");

let selectedColor = DEFAULT_COLOR;
let selectedScale = DEFAULT_SCALE;
let attachedTokenId = null;
let attachedTokenFallback = null;
let attachPending = false;
let currentPlayerId = null;
let currentSelection = [];
let obrReady = false;
let canRoll = false;
let lastRolledDie = null;
let latestSceneItems = [];
let currentAvatarUrl = null;

// Queued pool entries: [{ die, color }]
let queuedPool = [];

tokenAvatar.addEventListener("error", () => {
  tokenAvatar.hidden = true;
  tokenShield.hidden = false;
});

function setKnightPortrait(token) {
  const url = extractTokenPortraitUrl(token);
  if (url) {
    if (currentAvatarUrl !== url) {
      currentAvatarUrl = url;
      tokenAvatar.src = url;
    }
    tokenAvatar.hidden = false;
    tokenShield.hidden = true;
  } else {
    currentAvatarUrl = null;
    tokenAvatar.hidden = true;
    tokenAvatar.removeAttribute("src");
    tokenShield.hidden = false;
  }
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

  if (queuedPool.length > 0 && canRoll) {
    poolBar.hidden = false;
    rollPoolButton.textContent = `Roll Pool (${queuedPool.length})`;
  } else {
    poolBar.hidden = true;
  }
}

function paintTableSummary() {
  if (!canRoll || !attachedTokenId) {
    clearColorButton.disabled = true;
    clearAllButton.disabled = true;
    clearColorButton.textContent = `Clear ${selectedColor}`;
    readoutEl.textContent = "Attach a token to roll";
    return;
  }

  const myTokenDice = latestSceneItems
    .filter((item) => item.layer === "PROP")
    .filter((item) => {
      const die = item.metadata?.[DIE_KEY];
      if (!die || die.ownerTokenId !== attachedTokenId) return false;
      if (currentPlayerId && item.createdUserId && item.createdUserId !== currentPlayerId) {
        return false;
      }
      return true;
    })
    .map((item) => item.metadata[DIE_KEY]);

  const colorDice = myTokenDice.filter((die) => die.color === selectedColor);
  const colorCount = colorDice.length;
  const allCount = myTokenDice.length;

  clearColorButton.disabled = colorCount === 0;
  clearColorButton.textContent =
    colorCount > 0 ? `Clear ${selectedColor} (${colorCount})` : `Clear ${selectedColor}`;
  clearAllButton.disabled = allCount === 0;
  clearAllButton.textContent = allCount > 0 ? `All (${allCount})` : "All";

  if (allCount === 0) {
    readoutEl.textContent = "Right-click dice to queue a pool";
    return;
  }

  const summary = summarizePool(myTokenDice);
  if (summary.activeCount === 0) {
    readoutEl.textContent =
      summary.spentCount > 0
        ? `${summary.spentCount} spent on table`
        : "Rolling…";
    return;
  }

  const parts = [`High ${summary.highest}`];
  if (summary.gambits > 0) parts.push(`4+: ${summary.gambits}`);
  if (summary.strongGambits > 0) parts.push(`8+: ${summary.strongGambits}`);
  if (summary.spentCount > 0) parts.push(`${summary.spentCount} spent`);
  readoutEl.textContent = parts.join(" · ");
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
  button.addEventListener("click", async () => {
    if (!canRoll || !OBR.isAvailable) return;
    lastRolledDie = button.dataset.die;
    button.classList.remove("is-pop");
    void button.offsetWidth;
    button.classList.add("is-pop");
    await sendRoll([{ die: button.dataset.die, color: selectedColor }]);
  });

  button.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    if (!canRoll) return;
    queuedPool.push({ die: button.dataset.die, color: selectedColor });
    paintPool();
  });
}

rollPoolButton.addEventListener("click", async () => {
  if (!canRoll || queuedPool.length === 0) return;
  const batch = queuedPool;
  queuedPool = [];
  paintPool();
  await sendRoll(batch);
});

clearPoolButton.addEventListener("click", () => {
  queuedPool = [];
  paintPool();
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

  if (event.key === "Escape") {
    if (queuedPool.length > 0) {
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
      const batch = queuedPool;
      queuedPool = [];
      paintPool();
      await sendRoll(batch);
    } else if (lastRolledDie) {
      await sendRoll([{ die: lastRolledDie, color: selectedColor }]);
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
