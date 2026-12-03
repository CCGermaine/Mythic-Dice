export const EXTENSION_ID = "com.mythic-dice";

export function pluginKey(name) {
  return `${EXTENSION_ID}/${name}`;
}

// Persistent player metadata keys
export const TOKEN_KEY = pluginKey("attachedTokenId");
export const PENDING_KEY = pluginKey("attachPending");
export const SNAPSHOT_KEY = pluginKey("attachSnapshot");
export const COLOR_KEY = pluginKey("dieColor");
export const SCALE_KEY = pluginKey("dieScale");
export const PINNED_POOL_KEY = pluginKey("pinnedPool");

// Scene item metadata key
export const DIE_KEY = pluginKey("die");

// Local broadcast channels (popover <-> background, no network sync)
export const ROLL_CHANNEL = pluginKey("roll");
export const CLEAR_CHANNEL = pluginKey("clear");
export const DIE_ACTION_CHANNEL = pluginKey("dieAction");
