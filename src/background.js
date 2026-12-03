import OBR, { buildImage } from "@owlbear-rodeo/sdk";
import {
  DEFAULT_SCALE,
  DIE_SIZE,
  SPENT_SCALE_FACTOR,
  absoluteUrl,
  colorById,
  computeSpawnPoint,
  dieById,
  facePath,
  randomFace,
  rollDuration,
  rollPath,
  sameSelection,
  scaleById,
  spinDegrees,
  stepFace,
} from "./dice.js";
import {
  CLEAR_CHANNEL,
  DIE_ACTION_CHANNEL,
  DIE_KEY,
  EXTENSION_ID,
  PENDING_KEY,
  ROLL_CHANNEL,
  SCALE_KEY,
  SNAPSHOT_KEY,
  TOKEN_KEY,
} from "./ids.js";

let cachedTokenId = null;
let cachedScaleId = DEFAULT_SCALE;
let currentPlayerId = null;
let clearingTokenId = null;

function imageContent(url, mime) {
  return {
    width: DIE_SIZE,
    height: DIE_SIZE,
    url,
    mime,
  };
}

function grid() {
  return {
    dpi: DIE_SIZE,
    offset: { x: DIE_SIZE / 2, y: DIE_SIZE / 2 },
  };
}

function preloadImage(url) {
  if (typeof Image === "undefined") return;
  const img = new Image();
  img.decoding = "async";
  img.src = url;
}

function applyDieText(draft, mode) {
  if (mode === "active") {
    draft.text.plainText = "";
    return;
  }

  draft.text.type = "PLAIN";
  draft.text.plainText = mode === "bolster" ? "BOLSTER +1" : "GAMBIT";
  draft.text.style = {
    ...draft.text.style,
    fontSize: 26,
    fontWeight: 700,
    fillColor: mode === "bolster" ? "#f3cf72" : "#e7e2d8",
    fillOpacity: 0.92,
    strokeColor: "#141210",
    strokeOpacity: 0.95,
    strokeWidth: 6,
    textAlign: "CENTER",
  };
}

function syncCachedPlayer(metadata) {
  cachedTokenId = metadata?.[TOKEN_KEY] ?? null;
  if (metadata?.[SCALE_KEY]) {
    cachedScaleId = metadata[SCALE_KEY];
  }
}

async function attachToken(token) {
  clearingTokenId = null;
  cachedTokenId = token.id;
  await OBR.player.setMetadata({
    [TOKEN_KEY]: token.id,
    [PENDING_KEY]: false,
    [SNAPSHOT_KEY]: [],
  });
  const name = token.name || "token";
  OBR.notification.show(`Attached to ${name}`);
}

async function attachFromSelection(player) {
  if (!player.metadata?.[PENDING_KEY]) return;
  if (!(await OBR.scene.isReady())) return;

  const selection = player.selection ?? [];
  const blocked = player.metadata[SNAPSHOT_KEY] ?? [];
  if (sameSelection(selection, blocked)) return;
  if (selection.length === 0) {
    if (blocked.length !== 0) {
      await OBR.player.setMetadata({ [SNAPSHOT_KEY]: [] });
    }
    return;
  }

  const items = await OBR.scene.items.getItems(selection);
  const token = items.find((item) => item.layer === "CHARACTER");
  if (!token) return;

  await attachToken(token);
}

async function rollDicePool(requests) {
  if (!Array.isArray(requests) || requests.length === 0) return;

  const tokenId = cachedTokenId;
  if (!tokenId) {
    OBR.notification.show("Attach a character token first.");
    return;
  }
  if (!(await OBR.scene.isReady())) {
    OBR.notification.show("Open a scene before rolling.");
    return;
  }
  if (!(await OBR.player.hasPermission("PROP_CREATE"))) {
    OBR.notification.show("This room does not allow creating props.");
    return;
  }

  const valid = requests
    .map((req) => ({ spec: dieById(req?.die), color: colorById(req?.color) }))
    .filter((entry) => entry.spec && entry.color);

  if (valid.length === 0) {
    OBR.notification.show("That die or color is not in this set.");
    return;
  }

  const [allItems, gridDpi, canDelete] = await Promise.all([
    OBR.scene.items.getItems(),
    OBR.scene.grid.getDpi(),
    OBR.player.hasPermission("PROP_DELETE"),
  ]);

  const token = allItems.find((item) => item.id === tokenId && item.layer === "CHARACTER");
  if (!token) {
    cachedTokenId = null;
    await OBR.player.setMetadata({ [TOKEN_KEY]: null });
    OBR.notification.show("The attached token is not on this scene.");
    return;
  }

  const occupied = allItems
    .filter((item) => item.layer === "PROP" && item.metadata?.[DIE_KEY])
    .map((item) => item.position);

  const scaleSpec = scaleById(cachedScaleId);
  const baseScale = scaleSpec.scale;
  const builtItems = [];
  const landings = [];

  for (const { spec, color } of valid) {
    const face = randomFace(spec.sides);
    const to = computeSpawnPoint(token.position, occupied, gridDpi);
    occupied.push(to);

    const duration = rollDuration();
    const spin = spinDegrees();
    const rollUrl = absoluteUrl(rollPath(spec.id, color.id));
    const faceUrl = absoluteUrl(facePath(spec.id, face, color.id));

    if (canDelete) {
      // Zero-flash handoff: spawn the landed face at microscopic scale so
      // Owlbear decodes & uploads its GPU texture while the roll clip plays on top.
      const faceItem = buildImage(imageContent(faceUrl, "image/webp"), grid())
        .name(`${spec.id} ${face}`)
        .description(`${color.label} ${spec.id} showing ${face}`)
        .layer("PROP")
        .position(to)
        .rotation(spin)
        .scale({ x: 0.001, y: 0.001 })
        .disableHit(true)
        .metadata({
          [DIE_KEY]: {
            die: spec.id,
            face,
            color: color.id,
            phase: "rolling",
            ownerTokenId: tokenId,
            spent: false,
            bolster: false,
            baseScale,
          },
        })
        .build();

      const rollOverlay = buildImage(imageContent(rollUrl, "video/webm"), grid())
        .name(`${spec.id} rolling`)
        .layer("PROP")
        .position(to)
        .rotation(spin)
        .scale({ x: baseScale, y: baseScale })
        .disableHit(true)
        .locked(true)
        .build();

      builtItems.push(faceItem, rollOverlay);
      landings.push({
        id: faceItem.id,
        overlayId: rollOverlay.id,
        baseScale,
        duration,
      });
    } else {
      preloadImage(faceUrl);
      const item = buildImage(imageContent(rollUrl, "video/webm"), grid())
        .name(`${spec.id} ${face}`)
        .description(`${color.label} ${spec.id} showing ${face}`)
        .layer("PROP")
        .position(to)
        .rotation(spin)
        .scale({ x: baseScale, y: baseScale })
        .metadata({
          [DIE_KEY]: {
            die: spec.id,
            face,
            color: color.id,
            phase: "rolling",
            ownerTokenId: tokenId,
            spent: false,
            bolster: false,
            baseScale,
          },
        })
        .build();

      builtItems.push(item);
      landings.push({ id: item.id, faceUrl, duration });
    }
  }

  await OBR.scene.items.addItems(builtItems);

  for (const landing of landings) {
    setTimeout(async () => {
      try {
        if (landing.overlayId) {
          // Atomic single-frame swap: reveal the pre-decoded face and hide the
          // roll overlay in ONE updateItems commit so they never overlap or gap.
          await OBR.scene.items.updateItems([landing.id, landing.overlayId], (items) => {
            for (const draft of items) {
              if (draft.id === landing.overlayId) {
                draft.scale = { x: 0.0001, y: 0.0001 };
                draft.visible = false;
                continue;
              }
              const meta = draft.metadata?.[DIE_KEY];
              if (!meta) continue;
              draft.scale = { x: landing.baseScale, y: landing.baseScale };
              draft.disableHit = false;
              meta.phase = "landed";
            }
          });
          await OBR.scene.items.deleteItems([landing.overlayId]);
        } else {
          await OBR.scene.items.updateItems([landing.id], (items) => {
            for (const draft of items) {
              const meta = draft.metadata?.[DIE_KEY];
              if (!meta) continue;
              draft.image.url = landing.faceUrl;
              draft.image.mime = "image/webp";
              meta.phase = "landed";
            }
          });
        }
      } catch {
        // Die may have been deleted before landing; ignore safely.
      }
    }, landing.duration);
  }
}

async function rerollItems(items) {
  const dieItems = items.filter((item) => item.metadata?.[DIE_KEY]);
  if (dieItems.length === 0) return;

  const [canCreate, canDelete] = await Promise.all([
    OBR.player.hasPermission("PROP_CREATE"),
    OBR.player.hasPermission("PROP_DELETE"),
  ]);
  const useOverlay = canCreate && canDelete;

  const updates = new Map();
  const overlays = [];

  for (const item of dieItems) {
    const meta = item.metadata[DIE_KEY];
    const spec = dieById(meta.die);
    const color = colorById(meta.color);
    if (!spec || !color) continue;

    const face = randomFace(spec.sides);
    const faceUrl = absoluteUrl(facePath(spec.id, face, color.id));
    const rollUrl = absoluteUrl(rollPath(spec.id, color.id));
    const spin = spinDegrees();
    const baseScale = meta.baseScale ?? 1;
    let overlayId = null;

    if (useOverlay) {
      const overlay = buildImage(imageContent(rollUrl, "video/webm"), grid())
        .name(`${spec.id} rolling`)
        .layer("PROP")
        .position(item.position)
        .rotation(spin)
        .scale({ x: baseScale, y: baseScale })
        .disableHit(true)
        .locked(true)
        .build();
      overlays.push(overlay);
      overlayId = overlay.id;
    } else {
      preloadImage(faceUrl);
    }

    updates.set(item.id, {
      spec,
      color,
      face,
      rollUrl,
      faceUrl,
      spin,
      baseScale,
      overlayId,
      duration: rollDuration(),
    });
  }

  if (updates.size === 0) return;

  if (overlays.length > 0) {
    await OBR.scene.items.addItems(overlays);
  }

  await OBR.scene.items.updateItems([...updates.keys()], (drafts) => {
    for (const draft of drafts) {
      const next = updates.get(draft.id);
      const meta = draft.metadata?.[DIE_KEY];
      if (!next || !meta) continue;
      if (next.overlayId) {
        draft.image.url = next.faceUrl;
        draft.image.mime = "image/webp";
        draft.scale = { x: 0.001, y: 0.001 };
        draft.disableHit = true;
      } else {
        draft.image.url = next.rollUrl;
        draft.image.mime = "video/webm";
        draft.scale = { x: next.baseScale, y: next.baseScale };
      }
      draft.rotation = next.spin;
      applyDieText(draft, "active");
      draft.name = `${next.spec.id} ${next.face}`;
      draft.description = `${next.color.label} ${next.spec.id} showing ${next.face}`;
      meta.face = next.face;
      meta.phase = "rolling";
      meta.spent = false;
      meta.bolster = false;
    }
  });

  for (const [id, next] of updates) {
    setTimeout(async () => {
      try {
        if (next.overlayId) {
          await OBR.scene.items.updateItems([id, next.overlayId], (drafts) => {
            for (const draft of drafts) {
              if (draft.id === next.overlayId) {
                draft.scale = { x: 0.0001, y: 0.0001 };
                draft.visible = false;
                continue;
              }
              const meta = draft.metadata?.[DIE_KEY];
              if (!meta) continue;
              draft.scale = { x: next.baseScale, y: next.baseScale };
              draft.disableHit = false;
              meta.phase = "landed";
            }
          });
          await OBR.scene.items.deleteItems([next.overlayId]);
        } else {
          await OBR.scene.items.updateItems([id], (drafts) => {
            for (const draft of drafts) {
              const meta = draft.metadata?.[DIE_KEY];
              if (!meta) continue;
              draft.image.url = next.faceUrl;
              draft.image.mime = "image/webp";
              meta.phase = "landed";
            }
          });
        }
      } catch {
        // Die may have been deleted before landing.
      }
    }, next.duration);
  }
}

async function toggleSpentItems(items) {
  const ids = items.filter((item) => item.metadata?.[DIE_KEY]).map((item) => item.id);
  if (ids.length === 0) return;

  await OBR.scene.items.updateItems(ids, (drafts) => {
    for (const draft of drafts) {
      const meta = draft.metadata?.[DIE_KEY];
      if (!meta) continue;
      const nextSpent = !meta.spent;
      const base = meta.baseScale ?? draft.scale?.x ?? 1;
      meta.baseScale = base;
      meta.spent = nextSpent;
      meta.bolster = false;
      const nextScale = nextSpent ? base * SPENT_SCALE_FACTOR : base;
      draft.scale = { x: nextScale, y: nextScale };
      applyDieText(draft, nextSpent ? "spent" : "active");
    }
  });
}

async function nudgeDieFace(items, delta) {
  const target = items.find((item) => item.metadata?.[DIE_KEY]);
  if (!target) return;
  const meta = target.metadata[DIE_KEY];
  const spec = dieById(meta.die);
  const color = colorById(meta.color);
  if (!spec || !color) return;

  const nextFace = stepFace(Number(meta.face) || 1, spec.sides, delta);
  if (nextFace === meta.face) return;

  const faceUrl = absoluteUrl(facePath(spec.id, nextFace, color.id));
  preloadImage(faceUrl);

  await OBR.scene.items.updateItems([target.id], (drafts) => {
    for (const draft of drafts) {
      const draftMeta = draft.metadata?.[DIE_KEY];
      if (!draftMeta) continue;
      draftMeta.face = nextFace;
      draftMeta.phase = "landed";
      if (draftMeta.bolster && nextFace < 4) {
        draftMeta.bolster = false;
        applyDieText(draft, "spent");
      }
      draft.image.url = faceUrl;
      draft.image.mime = "image/webp";
      draft.name = `${spec.id} ${nextFace}`;
      draft.description = `${color.label} ${spec.id} showing ${nextFace}`;
    }
  });
}

async function handleDieAction(payload) {
  const action = payload?.action;
  const itemId = payload?.itemId;
  if (!action || !itemId) return;
  if (!(await OBR.scene.isReady())) return;

  if (action === "reroll") {
    const items = await OBR.scene.items.getItems([itemId]);
    const landed = items.filter((item) => item.metadata?.[DIE_KEY]?.phase === "landed");
    if (landed.length > 0) {
      await rerollItems(landed);
    }
    return;
  }

  if (action === "spend") {
    await OBR.scene.items.updateItems([itemId], (drafts) => {
      for (const draft of drafts) {
        const meta = draft.metadata?.[DIE_KEY];
        if (!meta || meta.phase !== "landed") continue;
        const base = meta.baseScale ?? draft.scale?.x ?? 1;
        meta.baseScale = base;
        if (!meta.spent) {
          meta.spent = true;
          meta.bolster = false;
          const nextScale = base * SPENT_SCALE_FACTOR;
          draft.scale = { x: nextScale, y: nextScale };
          applyDieText(draft, "spent");
        } else {
          meta.spent = false;
          meta.bolster = false;
          draft.scale = { x: base, y: base };
          applyDieText(draft, "active");
        }
      }
    });
    return;
  }

  if (action === "bolster") {
    await OBR.scene.items.updateItems([itemId], (drafts) => {
      for (const draft of drafts) {
        const meta = draft.metadata?.[DIE_KEY];
        if (!meta || meta.phase !== "landed") continue;
        const base = meta.baseScale ?? draft.scale?.x ?? 1;
        meta.baseScale = base;
        if (meta.bolster) {
          meta.spent = false;
          meta.bolster = false;
          draft.scale = { x: base, y: base };
          applyDieText(draft, "active");
        } else {
          if (Number(meta.face) < 4) continue;
          meta.spent = true;
          meta.bolster = true;
          const nextScale = base * SPENT_SCALE_FACTOR;
          draft.scale = { x: nextScale, y: nextScale };
          applyDieText(draft, "bolster");
        }
      }
    });
  }
}

async function clearDice(payload) {
  const tokenId = cachedTokenId;
  if (!tokenId) return;

  try {
    if (!(await OBR.scene.isReady())) return;
    if (!(await OBR.player.hasPermission("PROP_DELETE"))) {
      OBR.notification.show("This room does not allow deleting props.");
      return;
    }

    const allItems = await OBR.scene.items.getItems();
    const clearAll = Boolean(payload?.all);
    const colorId = payload?.color;

    const idsToDelete = allItems
      .filter((item) => item.layer === "PROP")
      .filter((item) => {
        const die = item.metadata?.[DIE_KEY];
        if (!die || die.ownerTokenId !== tokenId) return false;
        if (currentPlayerId && item.createdUserId && item.createdUserId !== currentPlayerId) {
          return false;
        }
        return clearAll || die.color === colorId;
      })
      .map((item) => item.id);

    if (idsToDelete.length === 0) {
      OBR.notification.show(
        clearAll ? "No dice on this token." : "No dice of that color on this token.",
      );
      return;
    }

    await OBR.scene.items.deleteItems(idsToDelete);
    const count = idsToDelete.length;
    OBR.notification.show(`Removed ${count} ${count === 1 ? "die" : "dice"}.`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Clear failed.";
    OBR.notification.show(message);
  }
}

async function detachIfTokenMissing(items) {
  const tokenId = cachedTokenId;
  if (!tokenId || clearingTokenId === tokenId) return;

  const exists = items.some((item) => item.id === tokenId && item.layer === "CHARACTER");
  if (exists) return;

  clearingTokenId = tokenId;
  const latest = await OBR.player.getMetadata();
  if (latest?.[TOKEN_KEY] !== tokenId) {
    clearingTokenId = null;
    return;
  }
  cachedTokenId = null;
  await OBR.player.setMetadata({ [TOKEN_KEY]: null });
  OBR.notification.show("Attached token was removed.");
}

function registerContextMenus() {
  const dieFilter = [{ key: ["metadata", DIE_KEY], value: undefined, operator: "!=" }];

  OBR.contextMenu.create({
    id: `${EXTENSION_ID}/attach-token`,
    icons: [
      {
        icon: absoluteUrl("/icon.svg"),
        label: "Attach Mythic Dice",
        filter: {
          min: 1,
          max: 1,
          every: [{ key: "layer", value: "CHARACTER" }],
        },
      },
    ],
    onClick(context) {
      const token = context.items[0];
      if (token) attachToken(token);
    },
  });

  OBR.contextMenu.create({
    id: `${EXTENSION_ID}/reroll-die`,
    icons: [
      {
        icon: absoluteUrl("/icons/reroll.svg"),
        label: "Reroll",
        filter: {
          min: 1,
          every: dieFilter,
        },
      },
    ],
    onClick(context) {
      rerollItems(context.items);
    },
  });

  OBR.contextMenu.create({
    id: `${EXTENSION_ID}/toggle-spent`,
    icons: [
      {
        icon: absoluteUrl("/icons/spent.svg"),
        label: "Mark Gambit",
        filter: {
          min: 1,
          every: [
            ...dieFilter,
            { key: ["metadata", DIE_KEY, "spent"], value: true, operator: "!=" },
          ],
        },
      },
      {
        icon: absoluteUrl("/icons/spent.svg"),
        label: "Mark Active",
        filter: {
          min: 1,
          every: [
            ...dieFilter,
            { key: ["metadata", DIE_KEY, "spent"], value: true, operator: "==" },
          ],
        },
      },
    ],
    onClick(context) {
      toggleSpentItems(context.items);
    },
  });

  OBR.contextMenu.create({
    id: `${EXTENSION_ID}/step-up`,
    icons: [
      {
        icon: absoluteUrl("/icons/step-up.svg"),
        label: "Face +1",
        filter: {
          min: 1,
          max: 1,
          every: [
            ...dieFilter,
            { key: ["metadata", DIE_KEY, "phase"], value: "landed", operator: "==" },
          ],
        },
      },
    ],
    onClick(context) {
      nudgeDieFace(context.items, 1);
    },
  });

  OBR.contextMenu.create({
    id: `${EXTENSION_ID}/step-down`,
    icons: [
      {
        icon: absoluteUrl("/icons/step-down.svg"),
        label: "Face -1",
        filter: {
          min: 1,
          max: 1,
          every: [
            ...dieFilter,
            { key: ["metadata", DIE_KEY, "phase"], value: "landed", operator: "==" },
          ],
        },
      },
    ],
    onClick(context) {
      nudgeDieFace(context.items, -1);
    },
  });
}

OBR.onReady(async () => {
  const [playerId, metadata] = await Promise.all([
    OBR.player.getId(),
    OBR.player.getMetadata(),
  ]);
  currentPlayerId = playerId;
  syncCachedPlayer(metadata);

  registerContextMenus();

  OBR.player.onChange((player) => {
    syncCachedPlayer(player.metadata);
    attachFromSelection(player);
  });

  OBR.broadcast.onMessage(ROLL_CHANNEL, async (event) => {
    try {
      const dice = event.data?.dice;
      await rollDicePool(dice);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Roll failed.";
      OBR.notification.show(message);
    }
  });

  OBR.broadcast.onMessage(CLEAR_CHANNEL, (event) => {
    clearDice(event.data);
  });

  OBR.broadcast.onMessage(DIE_ACTION_CHANNEL, async (event) => {
    try {
      await handleDieAction(event.data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Die action failed.";
      OBR.notification.show(message);
    }
  });

  let unsubscribeScene = null;
  const watchScene = async () => {
    if (unsubscribeScene) return;
    unsubscribeScene = OBR.scene.items.onChange((items) => {
      detachIfTokenMissing(items);
    });
    const initialItems = await OBR.scene.items.getItems();
    detachIfTokenMissing(initialItems);
  };

  if (await OBR.scene.isReady()) {
    watchScene();
  }
  OBR.scene.onReadyChange((ready) => {
    if (ready) {
      watchScene();
    } else if (unsubscribeScene) {
      unsubscribeScene();
      unsubscribeScene = null;
    }
  });
});
