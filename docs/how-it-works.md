# How it works

The popover is fixed at `367 × 694` CSS pixels and adapts automatically to Owlbear Rodeo's Light (*Aged Vellum & Rubric Brass*) and Dark (*Wyrd Forest Obsidian & Burnished Gold*) modes via `html[data-mode]`. From top to bottom it contains:

1. **Topbar:** Title, die-size toggle (**S / M / L**), and roll-sound mute button.
2. **Knight Banner:** Circular portrait medallion (using the attached `CHARACTER` token's image with an SVG heater-shield fallback), 1-click Smart Attach when unattached/off-scene with a single Character token selected, safe pick-mode switching, and a **Locate** button (`OBR.player.select` + padded `OBR.viewport.animateToBounds`).
3. **Pigment Bar:** Five color swatches (`1–5`) and the active Pigment Nameplate (`Ivory · White`, `Crimson · Red`, `Seer's Teal · Blue`, `Viridian · Green`, `Onyx · Black`), tinting surfaces with `color-mix(in oklab, ...)`.
4. **Die Reliquary:** Ascending `3×2` recessed die wells (`d4, d6, d8` / `d10, d12, d20`) with subtle corner die labels and queue badges.
5. **Interactive Pool Tray:** Shows a quiet hint and **↻ Again** shortcut when idle, or color-coded removable chips, a **Keep** (**Keep Arms**) pin toggle, **Roll Pool / Roll Arms**, and clear (`×`) when populated.
6. **Live Table Strip:** Real-time `⚔ DMG` (`highest + bolsterCount`), `◆ 4+` / `✦ 8+` Gambit counters, sorted interactive die pills (`Active → Rolling → Bolstered → Gambit`, crowning only the single highest active die and masking rolling dice as `…`), and a zero-CLS action bar (`Gambit`/`Restore`, `Bolster +1`/`Unbolster`, `↻ Reroll`).
7. **Clear Row:** `Clear <color> (N)` and `All (N)`.

Colors are white, red, blue, green, and black (`com.mythic-dice/dieColor`). Die size is `sm` (0.65×), `md` (1.0×), or `lg` (1.3×) (`com.mythic-dice/dieScale`). Switching color or size affects new rolls only and does not alter dice already on the table. Blue is the teal pigment in the art.

**Attaching a Knight:** The token id is stored in `com.mythic-dice/attachedTokenId` on the player, not the die's `attachedTo`. A die is its own `PROP` item so Owlbear's move tool can drag it, and deleting the token does not delete the die. If the token is deleted or leaves the `CHARACTER` layer, the attachment clears.

**Rolling & Local Broadcasts:** Left-clicking a die rolls immediately; right-clicking or `Shift+click` queues dice into a pool (capped at 12 entries). Pinned **Keep Arms** loadouts persist in `com.mythic-dice/pinnedPool` on player metadata. The popover sends local broadcast events (`roll`, `clear`, and `dieAction` with `destination: "LOCAL"`) to `background.html` so closing the popover mid-roll never strands a `.webm` overlay. Each die spawns in the first open slot around the token (scaled to grid DPI), plays its rolling `.webm` clip for 650–1450 ms while preloading its `.webp` face, then swaps atomically in place.

**Table & Map Actions:**
- **Gambit / Mark Gambit** — toggles a compact Gambit state (0.78× scale + stroked map label `GAMBIT`) and excludes the die from active Damage/Gambits. The metadata flag is still `spent`.
- **Bolster +1** — gambits a landed `4+` die (`spent: true, bolster: true`), adds `+1` to `⚔ DMG`, and labels the map prop `BOLSTER +1` in gold. Stepping a bolstered die below `4` with **Face -1** automatically downgrades it to plain `GAMBIT`.
- **Reroll** — resets `spent` and `bolster`, replays the roll clip in place, and lands on a new face.
- **Face +1 / Face -1** — steps a landed die's face up or down (clamped to `1..sides`).

**Clear** removes either the selected color or all of your dice rolled from the attached token (filtered by `ownerTokenId` and `createdUserId`). The background page checks `PROP_DELETE` at runtime and notifies the player if the room disallows deleting props.

Metadata lives under `com.mythic-dice/`:

- Player: `attachedTokenId`, `dieColor`, `dieScale`, `attachPending`, `attachSnapshot`, `pinnedPool`
- Each die: `die` — `die`, `face`, `color`, `phase` (`rolling` or `landed`), `ownerTokenId`, `spent`, `bolster`, `baseScale`
- Local broadcast channels: `roll`, `clear`, `dieAction`
