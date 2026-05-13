# The Colony Islands — Developer Notes

Point-and-click adventure game. Pure static HTML/CSS/JS — no server, no build step, GitHub Pages compatible. Playable on desktop and mobile (landscape).

## Game overview (`description.txt` has the full walkthrough)

12 scenes total. The goal: pick up a handkerchief → get it poisoned by a snake → poison honey → kill a bear → make warm clothes → climb a mountain → place a cross in a magical spring.

**All 12 scenes are implemented and playable.**

---

## File structure

```
index.html          — HTML skeleton, never needs touching for new scenes
style.css           — All layout; fixed sizes derived from image dimensions
game.js             — Engine + all scene/item/hotspot data
manifest.json       — PWA manifest (standalone launch, landscape lock)
description.txt     — Full game walkthrough (source of truth for puzzle logic)
scenes.txt          — One-line description of each scene
gfx/
  scenes/           — Scene backgrounds and toggle overlays
  sprites/          — Arrow PNGs, item PNGs, inventory bar PNG
  from-ai/          — Base AI-generated images (IGNORE — edited versions are in scenes/)
```

---

## Coordinate system

- Scene images are **1407×768 px** natively
- The game container renders at **1080×590 px** (= 1080 × 768/1407, preserving aspect ratio)
- `object-fit: fill` is used on the scene background — scale factors X=0.7676 and Y=0.7682 differ by <0.1%, so distortion is negligible
- All hotspot/toggle/arrow positions are **percentages of the 1080×590 container**
- The game scales down to fit smaller viewports via `transform: scale()`, capped at 1.0 (never upscales)

---

## Viewport scaling

```js
var scale = Math.min(1.0, window.innerWidth / GAME_W, window.innerHeight / GAME_H);
dom.game.style.transform = 'scale(' + scale + ')';
```

The cap at 1.0 is important — without it the inventory bar would stretch to fill large screens.

---

## Mobile support

The game is playable on mobile in **landscape orientation**. Portrait mode shows a rotate-device warning and hides the game.

### What was done

| Area | Implementation |
|---|---|
| Viewport | `maximum-scale=1, user-scalable=no, viewport-fit=cover` in the `<meta>` tag |
| Portrait warning | `#portrait-warning` div (index.html) shown via `@media (orientation: portrait) and (max-width: 1079px)` — desktop never sees it |
| Safe areas (notches) | `env(safe-area-inset-*)` padding on `#game-wrapper`; requires `viewport-fit=cover` |
| Tap delay | `touch-action: manipulation` on `#game` eliminates 300 ms delay |
| Tap highlight | `-webkit-tap-highlight-color: transparent` on `#game` suppresses the grey flash |
| Long-press callout | `-webkit-touch-callout: none` on `#game` prevents iOS "Save Image" popup |
| Context menu | `contextmenu` event on `dom.game` calls `preventDefault()` — stops Android long-press menu |
| Item examine | Right-click still works on desktop; on mobile, select an item then tap the eye button |
| Dialog text | Font size raised from 15 px to 17 px for legibility at ~0.6× mobile scale |
| Fullscreen | `requestFullscreen()` called on the "Tap to start" tap — hides the browser toolbar on Android |
| Orientation lock | `screen.orientation.lock('landscape')` called after entering fullscreen on Android |
| PWA | `manifest.json` declares `display: standalone, orientation: landscape` — iOS/Android home screen install launches without any browser UI |

### Fullscreen and browser toolbar

The browser toolbar takes up significant screen space on mobile, shrinking the effective viewport and causing the game to scale down too much. Two complementary solutions:

**Fullscreen API (Android Chrome):** The "Tap to start" prompt on the loading screen serves as the required user gesture. `requestFullscreen()` is called on that tap, hiding the toolbar entirely for the play session.

**PWA install (iOS Safari + Android):** `manifest.json` is linked from index.html. When the user adds the game to their home screen (Share → Add to Home Screen on iOS; install prompt on Android), it launches in `standalone` mode with no browser UI at all. This is the most reliable fix for iOS where `requestFullscreen` is not supported in Safari.

### Touch interaction summary

- **Tap hotspot** — same as click; works natively
- **Tap nav arrow** — navigate; works natively
- **Tap inventory item** — select it (tap again or tap another to deselect/combine)
- **Tap eye with item selected** — examine the item
- **Tap eye with nothing selected** — scene look text
- **Tap dialog strip** — dismiss early
- Right-click (desktop only) on inventory item — examine the item

### Hosting on GitHub Pages

All file paths have been verified case-correct (GitHub Pages runs Linux, which is case-sensitive). The full reference list (52 files across `gfx/scenes/` and `gfx/sprites/`) matches the actual filenames on disk exactly. One orphan file exists on disk but is never loaded: `gfx/scenes/scene4-moved-picture.png`.

---

## Inventory bar

- PNG: `gfx/sprites/t-inventory-base.png` — **937×132 px**, 8 wooden slots
- Rendered at natural size (937×132), centered at the bottom of the scene
- CSS: `width:937px; height:132px; left:50%; transform:translateX(-50%); bottom:0`
- Slot padding: `14px 72px` (the 72px matches the wooden end-cap width in the PNG)
- 8 inventory slots max; items rendered at `height: 90px; width: auto`
- Per-item height override: add `height: N` to the ITEMS entry (e.g. shovel uses 72)

## Look button

- Sprite: `gfx/sprites/inventory-eye.png`, rendered at `height: 64px`
- Positioned in the 71px gap to the right of the inventory bar: `left: calc(50% + 468px); bottom: 0; height: 132px`
- **If an item is selected:** clicking the eye shows that item's `examine` text (5000 ms) — this is the mobile substitute for right-click
- **If no item is selected:** clicking shows the current scene's `look` text (5000 ms)
- Each scene must define a `look` property — either a plain string or a function returning a string (use a function when the description should vary based on game state)
- Look descriptions should mention any visible atmospheric effects so players notice them

```js
// Plain string:
look: "A witty description of the scene.",

// State-dependent function:
look: function() {
  if (state.flags.bearDead) return "The bear is dead.";
  return "A large bear.";
},
```

Scenes with state-dependent look text: **scene 8** (bees present / smoked out / hive emptied), **scene 10** (bear alive / dead / skinned), **scene 12** (cross placed or not).

---

## Messages / dialog

Messages appear as a full-width strip at the **top** of the scene (`top: 0`), styled in dark amber. Click the strip to dismiss early. `showMessage(text, durationMs)` — default duration 3200 ms.

---

## Adding a new scene

### 1. Add the background image

Put the scene JPG/PNG in `gfx/scenes/`. Name it `sceneN-default.jpg`.

### 2. Add an entry to `SCENES` in `game.js`

```js
N: {
  bg: 'gfx/scenes/sceneN-default.jpg',
  hotspots: [
    {
      id: 'unique-id',
      label: 'Tooltip text',
      x: 0, y: 0, w: 0, h: 0,   // % of 1080×590 — use debug tool to measure
      visible: function() { return true; },
      onClick: function() {
        showMessage("Text shown to player.", 3500);
      },
      onUse: function(item) {    // optional — called when player uses a selected item here
        showMessage("...", 3500);
      }
    }
  ],
  toggles: [],   // see Toggle overlays section below
  nav: [
    { dir: 'left', to: 1, cx: 5, cy: 50 },  // cx,cy = arrow centre in %
  ]
}
```

Arrow directions available: `up`, `down`, `left`, `right`, `enter`

Arrow tooltips are automatically set from the direction: "Go north", "Go south", "Go west", "Go east", "Go inside".

Nav entries optionally support:
- `visible: function()` — if present and returns false, the arrow is hidden
- `onClick: function()` — if present, called instead of `navigate(nav.to)`; use this for conditional navigation (e.g. block entry unless item held)

### 3. Wire up navigation from adjacent scenes

Find the scene(s) that should link to the new one and add a `nav` entry pointing to it.

### 4. Use the debug tool to place hotspots

Press **D** in the browser to enter debug mode. Drag to mark an area — the panel shows `x, y, w, h` values ready to paste into the scene data. A copy button puts the values straight on the clipboard. Press **D** again to exit. The debug panel is draggable by its header.

### Polygon hotspots

For irregular shapes (e.g. a cross, a sword, an L-shaped area), use `polygon` instead of `x/y/w/h`. Points are `[x, y]` percentages of the 1080×590 container — the same coordinate system as rectangle hotspots. The browser restricts both rendering and pointer events to the polygon shape via `clip-path`.

```js
{
  id: 'cross',
  label: 'Take the cross',
  polygon: [
    [48, 8],  [56, 8],   // top of vertical bar
    [56, 32], [68, 32],  // top-right of horizontal bar
    [68, 42], [56, 42],  // bottom-right of horizontal bar
    [56, 78], [48, 78],  // bottom of vertical bar
    [48, 42], [36, 42],  // bottom-left of horizontal bar
    [36, 32], [48, 32],  // top-left of horizontal bar
  ],
  visible: function() { return !state.flags.crossTaken; },
  onClick: function() { ... }
}
```

The `x`, `y`, `w`, `h` fields are not needed when `polygon` is present. The debug tool only draws rectangles — for polygons, derive the points from rectangle measurements and adjust by hand, or use browser devtools to inspect the overlay.

### Oval hotspots

For roughly elliptical shapes (e.g. a face, a pool, a round object), use `oval` instead of `x/y/w/h` or `polygon`. Values are percentages of the 1080×590 container.

```js
{
  id: 'spring',
  label: 'The magical spring',
  oval: { cx: 58, cy: 62, rx: 14, ry: 8 },
  visible: function() { return !state.flags.crossPlaced; },
  onClick: function() { ... }
}
```

The debug tool supports oval mode — press **O** in the browser to switch to oval mode (drag a bounding box; the tool derives `cx`, `cy`, `rx`, `ry` automatically). Press **O** again or **D** to exit. The hover outline uses a sibling SVG `<ellipse>` element so it follows the clipped shape correctly.

### DOM order and click priority

Later entries in the `hotspots` array render later in the DOM and therefore intercept clicks first. If a large background hotspot is blocking a smaller foreground one, move the background hotspot **earlier** in the array so the foreground hotspot renders on top.

---

## Toggle overlays

Two variants:

**Partial overlay (transparent PNG):** paint only the changed region, leave the rest transparent. The overlay sits on top of the background and only affects the painted area.

**Full replacement (opaque JPG/PNG):** a completely opaque image that covers the entire scene. Used when the whole scene needs to change state (e.g. scene 6 grave dug up, scene 10 bear dead). Works identically in the engine — the opaque image simply covers the background entirely.

In both cases, the image must be **1407×768 px** and no position/size values are needed.

```js
toggles: [
  {
    src: 'gfx/scenes/toggle-sceneN-state.png',  // or .jpg for full replacements
    show: function() { return state.flags.someFlag; }
  }
]
```

---

## Game state

```js
const state = {
  scene: 1,
  inventory: [],
  selectedItem: null,   // key of currently selected inventory item, or null
  flags: {
    handkerchiefTaken:  false,
    honeyPoisoned:      false,
    beesGone:           false,
    pictureMoved:       false,
    torchTaken:         false,   // set on pickup; never reset — prevents re-pickup after use
    knifeTaken:         false,
    shovelTaken:        false,
    bearDead:           false,
    bearSkinTaken:      false,
    graveDug:           false,
    crossTaken:         false,
    crossPlaced:        false,
    messageRead:        false,
    needleThreadTaken:  false,
  }
}
```

**Important:** For any item that can be consumed/removed from inventory during gameplay, use a persistent `taken` flag (set on pickup, never reset) to control the pickup hotspot's `visible()` and the toggle overlay's `show()`. Do **not** use `state.inventory.includes(...)` for this — the item may have been consumed and the hotspot would incorrectly reappear.

Add a new `taken` flag for every pickupable item that can be consumed.

---

## Items

All items are pre-defined in `ITEMS`. Sprites are in `gfx/sprites/item-*.png`.

| Key | Name | Notes |
|---|---|---|
| `handkerchief` | Handkerchief | Picked up from dead man (scene 1) |
| `poisonHandkerchief` | Poisoned Handkerchief | After snake spits on it (scene 2); consumed when combined with honey |
| `torchUnlit` | Torch | Picked up from ruins (scene 9) |
| `torchLit` | Lit Torch | After lighting from campfire (scene 1); consumed when used on beehive |
| `shovel` | Shovel | Picked up from garden outside house (scene 3); consumed when grave is dug |
| `knife` | Knife | Picked up from ruins (scene 9) |
| `honey` | Honey | Taken from beehive (scene 8) |
| `poisonedHoney` | Poisoned Honey | Combination of `honey` + `poisonHandkerchief`; consumed when fed to bear |
| `needleThread` | Needle & Thread | Picked up from table in house (scene 4); consumed when combined with bear skin |
| `bearSkin` | Bear Skin | After using knife on dead bear (scene 10); consumed when combined with needle & thread |
| `bearClothes` | Bear Clothes | Combination of `bearSkin` + `needleThread`; required to enter mountain (scene 11→12) |
| `cross` | Cross | Dug up from Herman Nelson's grave (scene 6 / scene 7) |
| `crossGlowing` | Sacred Cross | After placing cross in spring (scene 12); triggers win |

To give the player an item: `pickupItem('itemKey')` — returns false if inventory is full (8 slots). The item is added to `state.inventory` immediately but does **not** appear in the inventory bar until the fly animation completes (~440 ms). Do not call `renderInventory()` after `pickupItem()` — `flyItemToInventory` does it automatically at the end of the animation.

To swap/transform an item (e.g. unlit torch → lit torch):
```js
var idx = state.inventory.indexOf('torchUnlit');
if (idx !== -1) { state.inventory[idx] = 'torchLit'; renderInventory(); }
```
Transformations are not pickups — call `renderInventory()` immediately, then optionally call `flyItemToInventory('newItemKey', lastClickPos.x, lastClickPos.y)` to animate the new sprite flying into the slot.

To consume an item (remove from inventory without replacing):
```js
var idx = state.inventory.indexOf('torchLit');
if (idx !== -1) { state.inventory.splice(idx, 1); renderInventory(); }
```

---

## Item interactions

### onUse (item on hotspot)

Add an `onUse(item)` handler to a hotspot to respond when the player selects an inventory item and clicks that hotspot. The `item` argument is the item key string. If the hotspot has no `onUse`, using a selected item on it silently deselects it.

```js
onUse: function(item) {
  if (item === 'torchLit') {
    // do something
  } else {
    showMessage("That doesn't work here.", 3000);
  }
}
```

### Combinations (item on item)

Defined in `COMBINATIONS` — keys are two item keys sorted alphabetically and joined with `+`. If no combination matches, a random message from `COMBINE_FAILURES` is shown.

```js
'honey+poisonHandkerchief': function() { ... }   // → poisonedHoney (consumes handkerchief)
'bearSkin+needleThread':    function() { ... }   // → bearClothes (consumes needleThread)
```

---

## Loading screen

A `#loading-screen` div is shown immediately on page load. It displays the game title, a progress bar, and a count as images load.

**Flow:** progress bar fills → label changes to pulsing "Tap to start" → user taps → fullscreen requested → loading screen fades out → intro begins

All images are preloaded before the intro starts — scene backgrounds, toggle overlays, and all intro images (wizard slides, EP logo, Colony Islands title, George card) — preventing mid-sequence flicker on remote hosts.

The "Tap to start" gate is intentional: `requestFullscreen()` requires a user gesture, so the tap satisfies that requirement naturally without adding extra UI.

---

## Intro sequence

The game opens with a full-screen intro before the first scene fades in.

**Flow:** EP logo flash → Colony Islands title (~4 s) → 5 wizard story slides → George final card → game starts

### Scaling
The entire intro lives inside `#game` (the same 1080×590 div that gets `transform: scale()`), so it scales correctly on all screen sizes including phones. `#intro-screen` uses `position: absolute` (not fixed).

### EP logo flash (`runIntro`, `addEPFlash`)
- `gfx/scenes/ExtremePower-logo.png` (440 px wide) fades in, then `addEPFlash(logo, screen)` fires a burst effect (flicker, glow, shockwave ring, 8 sparks) centred on the logo
- All flash elements use `position: absolute` and are appended to `#intro-screen` — confined to the 1080×590 game area, not the full viewport
- Coordinates are converted from screen space to unscaled game space: `(screenX - gameRect.left) / scale`
- Logo fades out; Colony Islands title (`gfx/scenes/ColonyIslands.png`) fades in for ~4 s then fades out

### Story slides (`runStorySlides`)
- Renders inside a `#story-frame` div (1080×590, `position: relative`) centred in `#intro-screen`
- 5 panels: `gfx/scenes/scene-intro-wizard1.jpg` through `scene-intro-wizard5.jpg`
- Images use `object-fit: contain` to preserve aspect ratio (black bars if needed)
- Each slide waits for `img.onload` (or checks `img.complete`) before fading in — prevents re-flash of the previous image on slow/remote connections
- Each slide fades in its image, then its caption text 1.1 s later
- **Click anywhere on the frame** to advance; no auto-timer
- **"Skip intro"** button (bottom-right, `stopPropagation`) jumps straight to the game

### George final card
- After the 5th slide, the frame swaps in `gfx/scenes/scene-intro-george.png` (`object-fit: contain`) — also guarded by `onload`/`complete` before fade-in
- "George. That's you." text fades in over a semi-transparent dark overlay for readability
- **Click anywhere** to continue (hint reads "click anywhere to start"); no auto-timer
- On click, the frame fades out and the game begins

### Scene/inventory fade-in
- `#scene-container` starts at `opacity: 0` and fades in when the intro completes
- `#inventory-bar` starts at `opacity: 0` and fades in 500 ms after the scene

---

## Atmospheric effects

Each scene has living visual effects (fire, fireflies, fog, bees, snow, etc.) rendered by `renderSceneEffects(id)`, which is called automatically at the end of every `renderScene()`.

```js
function renderSceneEffects(id) {
  // Removes any existing .scene-effects wrapper, creates a fresh one,
  // appends it to dom.sceneContainer, then delegates to per-scene helpers.
}
```

The wrapper div has `pointer-events: none; z-index: 15` so it never blocks hotspot interaction.

### Adding or changing effects

Each scene has its own helper function, e.g. `addEffectsScene6(wrap)`. Edit that function to change that scene's effects. All shared primitives live above the per-scene functions:

| Helper | Used in | What it does |
|---|---|---|
| `addFireEffect(wrap)` | scene 1 | campfire at hardcoded position |
| `addFireEffectAt(wrap, cx, cy, n)` | scenes 4, 9 | fire at % position with `n` embers |
| `addTorchEffect(wrap)` | scene 2 | blue-ish cave torch |
| `addFlowerGlow(wrap, cx, cy, r, g, b, size, blur)` | several | radial glow at % position |
| `addFlowerMotes(wrap, cx, cy, r, g, b, n)` | several | rising mote particles |
| `addFlowerGlows1/2(wrap)` | scenes 1, 2 | pre-positioned flower clusters |
| `addWindowGlow(wrap, cx, cy)` | scenes 3, 5 | warm amber window glow |
| `addDustMotes(wrap, cx, cy, n)` | scenes 5, 7, 9 | slowly drifting dust |
| `addFireflies(wrap, positions)` | scene 6 | green blinking fireflies at given `[x,y]%` list |
| `addBees(wrap, cx, cy)` | scene 8 | orbiting bee dots around hive |
| `addSnowflakes(wrap, n)` | scene 11 | falling snowflakes |
| `addSpringSparkles(wrap, cx, cy, n)` | scene 12 | rising sparkles from spring |
| `addSpringAura(wrap, cx, cy)` | scene 12 | multi-layer pulsing aura |
| `addSwirl(wrap, cx, cy)` | scene 12 | orbiting coloured particles |
| `addFlies(wrap, cx, cy)` | scene 1 | randomly drifting fly dots above dead man |
| `addChimneySmoke(wrap, cx, cy)` | scene 3 | rising smoke puffs from chimney |
| `addRoomFlicker(wrap)` | scene 4 | subtle firelight flicker across room |
| `addFog(wrap)` | scene 6 | low fog drifting near the ground |

### Effect sizing note

All effect elements live inside `#game`, which has `transform: scale()` applied by the viewport scaling code. Pixel sizes (widths, radii, translate values) therefore scale correctly on all screen sizes — no special handling needed.

### Fly movement

`addFlies` uses JS-generated unique `@keyframes` per fly (injected into `<head>` via a `<style>` element) with randomised waypoints, giving erratic non-circular movement. Each call injects new keyframe names using `Date.now()` to avoid collisions across scene transitions.

### Bees re-appearing after honey taken

When the player takes the honey from `beehive-open`, that hotspot's `onClick` resets `state.flags.beesGone = false` and calls `renderSceneEffects(8)` immediately, so the bee effect reappears without a scene reload.

---

## Win sequence (`triggerWin`)

Called ~1.2 s after the cross is placed in the spring (scene 12).

1. All hotspots and nav arrows removed; a click-blocking overlay added
2. Glow pulse and swirl spin animate on the cross position
3. Scene fades to black over ~2 s; glow/swirl removed when black
4. Scrolling credits appear (JS rAF scroll, stops at "Thank you for playing")
5. "Play again" button reloads the page

---

## Scene 1 — fully implemented

**Background:** `gfx/scenes/scene1-default.jpg`

**Hotspots:**
- `handkerchief` — picks up item; sets `handkerchiefTaken`; triggers overlay
- `empty-pocket` — examine only; visible after handkerchief taken
- `campfire` — examine; `onUse(torchUnlit)` lights the torch (transforms to `torchLit`)
- `wildflowers`, `cave-flowers`, `man-face`, `man-foot` — examine only

**Toggle overlays:**
- `toggle-scene1-without-handkerchief.png` — shown when `handkerchiefTaken`

**Effects:** campfire fire, flower glows/motes (pink wildflowers + blue cave-flowers), flies circling the dead man

**Navigation:** up → 10, down → 9, left → 8, enter → 2

---

## Scene 2 (Cave) — fully implemented

**Background:** `gfx/scenes/scene2-default.jpg`

**Hotspots:**
- `snake` — onClick: auto-poisons handkerchief if held; `onUse`: handkerchief poisons it, knife gets a warning, other items get generic disdain
- `altar` — examine; `onUse`: item-specific responses
- `torch-wall` — examine; `onUse(torchUnlit)`: blue flame refuses to share
- `stone-face`, `pottery`, `skeleton`, `purple-plants`, `blue-crystals`, `ceiling-glow` — examine only

**Effects:** blue cave torch flame, flower glows/motes on cave flowers

**Navigation:** up → 1

---

## Scene 3 (House exterior) — fully implemented

**Background:** `gfx/scenes/scene3-default.jpg`

**Hotspots:**
- `shovel` — picks up item; sets `shovelTaken`; hidden after pickup
- `mailbox` — examine; `onUse(knife)`: notices the unlocked door mid-pry
- `climbing-flowers`, `window-left`, `window-right`, `garden-flowers`, `fence`, `mountain-view` — examine only

**Toggle overlays:**
- `toggle-scene3-without-shovel.png` — shown when `shovelTaken`

**Effects:** chimney smoke rising from roofline, warm window glows (two windows), flower glows/motes on climbing flowers and garden flowers

**Navigation:** down → 8, enter → 4, right → 10

---

## Scene 4 (House interior) — fully implemented

**Background:** `gfx/scenes/scene4-default.jpg`

**Hotspots:**
- `painting` — onClick: hint that something sharp is needed; `onUse(knife)` moves the picture, sets `pictureMoved`, reveals scroll
- `scroll` — visible after picture moved; navigates to scene 5
- `painting-leaning` — examine only; visible after picture moved
- `needleThread` — picks up item; sets `needleThreadTaken`; hidden after pickup (toggle shows thread on table until taken)
- `fireplace`, `mantelpiece`, `window`, `bed`, `rope`, `backpack` — examine only

**Toggle overlays:**
- `toggle-scene4-moved-picture.png` — shown when `pictureMoved`
- `toggle-scene4-thread-on-table.png` — shown when `!needleThreadTaken`

**Effects:** fireplace fire, subtle room firelight flicker across walls

**Navigation:** left → 3

---

## Scene 5 (House interior — scroll revealed) — fully implemented

**Effects:** dust motes drifting in the air, warm lantern glow at right edge

**Navigation:** left → 4

---

## Scene 6 (Graveyard) — fully implemented

**Background:** `gfx/scenes/scene6-default.jpg`

**Hotspots (gravestones — examine only):**
- `grave-caldwell`, `grave-evans`, `grave-davis`, `grave-vance`, `grave-parker`, `grave-reid`, `grave-julia-reed`, `grave-moore` — various family names
- `grave-wright` — Ebenezer Wright; hidden when `graveDug` (disappears under replacement image)
- `monument-stone`, `monument-reid`, `monument-moore` — family monuments

**Hotspots (puzzle):**
- `herman-grave` — visible when `!graveDug`; onClick hints at shovel; `onUse(shovel)` digs the grave, **consumes shovel**, sets `graveDug`, navigates to scene 7
- `grave-empty` — visible when `crossTaken`; examine only

**Toggle overlays:**
- `scene6-dugup-grave.jpg` — **full opaque replacement**; shown when `graveDug`

**Effects:** fireflies drifting between headstones, ground fog clinging near the base of gravestones

**Navigation:** right → 9, up → 8

---

## Scene 7 (Herman Nelson's grave — closeup) — fully implemented

**Background:** `gfx/scenes/scene7-default.jpg`

**Hotspots:**
- `cross` — visible when `!crossTaken`; picks up `cross`; sets `crossTaken`
- `arm-bone` — examine only; visible when `crossTaken`
- `skull`, `shovel-in-dirt`, `bones`, `nails`, `gravestone`, `grave-wall` — examine only (**coordinates need placing with debug tool**)

**Toggle overlays:**
- `toggle-scene7-cross-taken.png` — shown when `crossTaken`

**Effects:** dust motes rising from the disturbed earth

**Navigation:** left → 6

---

## Scene 8 (Bee Tree Field) — fully implemented

**Background:** `gfx/scenes/scene8-default.png`

**Hotspots:**
- `beehive` — visible when bees present and honey not taken; `onUse(torchLit)` scatters bees and **removes torch from inventory**; `onUse(knife)` gets a warning
- `beehive-open` — visible when `beesGone` and no honey; onClick takes honey; `onUse(knife)` response
- `beehive-taken` — visible when honey in inventory; examine
- `tree`, `rocks-left`, `wildflowers` — examine only

**Toggle overlays:**
- `toggle-scene8-without-bees.png` — shown when `beesGone`

**Effects:** orbiting bee dots around the hive (only when `!beesGone`); pollen motes drifting from canopy always

**Navigation:** right → 1, down → 6, up → 3

---

## Scene 9 (Ancient Ruins) — fully implemented

**Background:** `gfx/scenes/scene9-default.jpg`

**Hotspots:**
- `torch` — picks up `torchUnlit`; sets `torchTaken`; hidden after pickup
- `torch-taken` — examine bracket; visible when `torchTaken`
- `knife` — picks up `knife`; sets `knifeTaken`; hidden after pickup
- `knife-taken` — examine bench; visible when `knifeTaken`
- Other examine-only hotspots for ruins details

**Toggle overlays:**
- `toggle-scene9-without-knife.png` — shown when `knifeTaken`
- `toggle-scene9-without-torch.png` — shown when `torchTaken`

**Effects:** purple crystal glow, dust motes, warm torch bracket glow (when torch taken)

**Navigation:** up → 1, left → 6

---

## Scene 10 (Bear Field) — fully implemented

**Background:** `gfx/scenes/scene10-default.jpg`

**Hotspots:**
- `bear` — visible when `!bearDead`; onClick: tense description; `onUse(poisonedHoney)` → bear dies, honey consumed, `bearDead` set; if plain honey → bear rejects it; other items get witty responses
- `bear-dead` — visible when `bearDead && !bearSkinTaken`; `onUse(knife)` → skins bear, picks up `bearSkin`, sets `bearSkinTaken`
- `bear-remains` — visible when `bearSkinTaken`; examine only
- `field`, `trees` — examine only

**Toggle overlays (full opaque replacements):**
- `scene10-deadbear.jpg` — shown when `bearDead && !bearSkinTaken`
- `scene10-deadbear-skinned.jpg` — shown when `bearSkinTaken`

**Effects:** none (bear field is intentionally still and tense)

**Navigation:** down → 1, left → 3, right → 11

---

## Scene 11 (Mountain Base) — fully implemented

**Background:** `gfx/scenes/scene11-default.jpg`

**Hotspots:**
- `mountain-face` — examine (x:27.9,y:1.1,w:35.9,h:36.8 placed)
- `mountain-sign`, `tree` — examine only (**coordinates need placing with debug tool**)

**Effects:** falling snowflakes drifting down from the heights

**Navigation:**
- left → 10
- up → 12 (arrow always visible; `onClick` blocks with cold-weather message unless `bearClothes` is in inventory)

---

## Scene 12 (Mountain Top) — fully implemented

**Background:** `gfx/scenes/scene12-default.jpg`

**Hotspots:**
- `spring` — visible when `!crossPlaced`; examine; `onUse(cross)` → transforms cross to `crossGlowing`, sets `crossPlaced`, refreshes scene, calls `triggerWin()` after 1.2 s
- `spring-done` — visible when `crossPlaced`; examine only
- `mountain-top`, `sacred-cross` — examine only

**Toggle overlays:**
- `scene12-win.jpg` — **full opaque replacement**; shown when `crossPlaced`

**Effects:** spring aura (multi-layer pulsing glow), swirling coloured particles, rising sparkles — all centred on the spring at ~(58%, 60%)

**Navigation:** down → 11

---

## Hotspot coordinates still needing debug tool placement

- Scene 7: `skull`, `shovel-in-dirt`, `bones`, `nails`, `gravestone`, `grave-wall`, `arm-bone`
- Scene 11: `mountain-sign`, `tree`
- Scene 4: `rope`, `backpack`
- Scene 6: `grave-julia-reed`, `graveyard-tree`, `iron-fence`
- Scene 10: `bear`, `bear-dead`, `bear-remains`, `field`, `trees`
