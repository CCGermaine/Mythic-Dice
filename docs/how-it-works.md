# How it works

The popover is 280 by 500. The header holds the title, a die-size toggle (**S / M / L**), and a roll-sound mute button. Below it sit the token attach bar, the five color swatches, six dice in two columns (`d4, d10, d6, d12, d8, d20`), a quiet Mythic Bastionland pool readout (`High · 4+ · 8+`), and Clear buttons (`Clear <color>` and `All`).

Colors are white, red, blue, green, and black (`com.mythic-dice/dieColor`). Die size is `sm` (0.65×), `md` (1.0×), or `lg` (1.3×) (`com.mythic-dice/dieScale`). Switching color or size affects new rolls only and does not alter dice already on the table. Blue is the teal pigment in the art.

**Attach to Token** waits for the next Character-layer click while keeping the previous attachment until a new token is picked (clicking again cancels). You can also **right-click any Character token** on the map and choose **Attach Mythic Dice**. The token id is `com.mythic-dice/attachedTokenId` on the player, not the die's `attachedTo`. A die is its own prop, so Owlbear's move tool can drag it, and deleting the token does not delete the die. If the token is deleted or leaves the Character layer, the attachment clears.

**Left-clicking** a die rolls immediately; **right-clicking** queues dice into a pool so a handful can be rolled together. The popover sends local broadcast events (`com.mythic-dice/roll` and `com.mythic-dice/clear` with `destination: "LOCAL"`) to the background page—no transient command metadata is synced to other players. Each die spawns in the first open slot around the token (scaled to the scene's grid DPI), plays its rolling `.webm` clip at a random spin for 650–1450 ms while preloading its landing `.webp` face, then swaps in place to that flat face. There is no result toast.

**On-table context menu actions** appear when right-clicking a Mythic Die:
- **Reroll** — replays the roll clip in place and lands on a new face.
- **Mark Spent / Mark Active** — toggles a compact `SPENT` state (0.78× scale + label) for spent Gambits, excluding the die from the active pool readout.
- **Face +1 / Face -1** — steps a landed die's face up or down (clamped to `1..sides`) for countdown or hazard dice.

**Clear** removes either the selected color or all of your dice rolled from the attached token (filtered by `ownerTokenId` and `createdUserId`). The background page checks `PROP_DELETE` at runtime and notifies the player if the room disallows deleting props.

Metadata lives under `com.mythic-dice/`:

- Player: `attachedTokenId`, `dieColor`, `dieScale`, `attachPending`, `attachSnapshot`
- Each die: `die` — `die`, `face`, `color`, `phase` (`rolling` or `landed`), `ownerTokenId`, `spent`, `baseScale`
- Local broadcast channels: `roll`, `clear`
