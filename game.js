/* ============================================================
   THE COLONY ISLANDS - Game Engine
   ============================================================ */

// Scene images are 1407x768. Container is 1080x590.
// Scale factors: 1080/1407=0.7676 and 590/768=0.7682 - <0.1% diff, no distortion.
const GAME_W = 1080;
const GAME_H = 590;

// Arrow display height in px (width is auto, maintains sprite aspect ratio)
const ARROW_H = 80;
// Item display height in px inside inventory slots
const ITEM_H  = 90;

// ── Arrow images ─────────────────────────────────────────────
const ARROW_IMGS = {
  up:    'gfx/sprites/arrow-up.png',
  down:  'gfx/sprites/arrow-down.png',
  left:  'gfx/sprites/arrow-left.png',
  right: 'gfx/sprites/arrow-right.png',
  enter: 'gfx/sprites/arrow-enter.png',
};

// ── Item definitions ─────────────────────────────────────────
const ITEMS = {
  cross: {
    img: 'gfx/sprites/item-cross.png', name: 'Cross',
    examine: "A stone cross, dug from a grave. It hums faintly in your hands - either mystical significance or the early stages of a panic attack. Possibly both."
  },
  crossGlowing: {
    img: 'gfx/sprites/item-cross-glowing.png', name: 'Sacred Cross',
    examine: "The cross pulses with a warm golden light, transformed by the magical spring. It feels important in a way that is difficult to overstate. You try not to drop it."
  },
  torchUnlit: {
    img: 'gfx/sprites/item-torch.png', name: 'Torch',
    examine: "A solid wooden torch, unlit. Full of potential. Like most things that haven't been set on fire yet."
  },
  torchLit: {
    img: 'gfx/sprites/item-torch-lit.png', name: 'Lit Torch',
    examine: "A burning torch. Warm, bright, and a constant reminder that you are carrying fire with your bare hands. Going well so far."
  },
  honey: {
    img: 'gfx/sprites/item-honey.png', name: 'Honey',
    examine: "Wild honey, still fragrant and amber-gold. Under other circumstances this would be a lovely afternoon snack. These are not those circumstances."
  },
  poisonedHoney: {
    img: 'gfx/sprites/item-poison-honey.png', name: 'Poisoned Honey',
    examine: "Honey laced with snake venom. It still smells wonderful. That is the most unsettling part."
  },
  bearSkin: {
    img: 'gfx/sprites/item-bear-skin.png', name: 'Bear Skin', height: 70,
    examine: "The skin of a bear - heavy, warm, and unmistakably bear. It needs some work before it becomes something wearable. You have a feeling needle and thread would help."
  },
  bearClothes: {
    img: 'gfx/sprites/item-bear-clothes.png', name: 'Bear-Skin Clothes', height: 70,
    examine: "Rough but effective cold-weather clothing, stitched together from bear skin. I thought it smelled bad from the outside. It will keep you warm though."
  },
  needleThread: {
    img: 'gfx/sprites/item-needlethread.png', name: 'Needle & Thread', height: 54,
    examine: "A sturdy needle threaded with heavy waxed cord. The kind used for leather work. Someone kept it ready on the table. You get the feeling they knew what it was for."
  },
  shovel: {
    img: 'gfx/sprites/item-shovel.png', name: 'Shovel', height: 72,
    examine: "A well-maintained shovel. Useful for digging things up. You tell yourself that's all it will be used for, and you almost believe it."
  },
  knife: {
    img: 'gfx/sprites/item-knife.png', name: 'Knife',
    examine: "An old knife with a worn handle and a blade that is still very sharp. Someone cared for this for years, then left it on a stone slab in some ruins. People contain multitudes."
  },
  handkerchief: {
    img: 'gfx/sprites/item-handkerchief.png', name: 'Handkerchief',
    examine: "A white handkerchief, monogrammed with someone else's initials. Whoever owned it is past caring. You are past feeling guilty about that. Mostly."
  },
  poisonHandkerchief: {
    img: 'gfx/sprites/item-poison-handkerchief.png', name: 'Poisoned Handkerchief',
    examine: "A handkerchief thoroughly soaked in snake venom. It has graduated from 'slightly morbid' to 'actively dangerous'. You are careful not to blow your nose on it."
  },
};

// ── Item combinations ─────────────────────────────────────────
// Keys are the two item keys sorted alphabetically and joined with '+'.
// Each handler receives no arguments; use state.inventory / state.flags directly.
const COMBINATIONS = {
  'honey+poisonHandkerchief': function() {
    if (state.flags.honeyPoisoned) {
      showMessage("The honey is already poisoned. You've done quite enough to it.", 3500);
      return;
    }
    state.flags.honeyPoisoned = true;
    var idx = state.inventory.indexOf('honey');
    if (idx !== -1) { state.inventory[idx] = 'poisonedHoney'; }
    var hIdx = state.inventory.indexOf('poisonHandkerchief');
    if (hIdx !== -1) { state.inventory.splice(hIdx, 1); }
    renderInventory();
    showMessage("You carefully drip the venom from the handkerchief into the honey. It dissolves with a faint hiss. The handkerchief is spent. The honey now has a certain edge to it that wasn't there before.", 5500);
  },
  'handkerchief+honey': function() {
    showMessage("Honey and a white handkerchief - you're thinking in exactly the right direction. The handkerchief just needs to be poisoned first. The snake in the cave seemed keen to help with that.", 5000);
  },
  'handkerchief+torchLit': function() {
    showMessage("You briefly consider holding the handkerchief to the flame. You've made questionable decisions today, but you'd like to keep that number manageable.", 4500);
  },
  'poisonHandkerchief+torchLit': function() {
    showMessage("Setting fire to a venom-soaked cloth would release something into the air. Something you probably shouldn't breathe. You put the torch away.", 4500);
  },
  'honey+torchLit': function() {
    showMessage("You hold the honey near the flame. It warms gently and smells incredible. This is not a useful thing you've done.", 4000);
  },
  'honey+knife': function() {
    showMessage("You could technically spread the honey with the knife. There is nothing to spread it on, and this is not that kind of adventure.", 4000);
  },
  'honey+shovel': function() {
    showMessage("A shovel full of honey. You've considered it. You've reconsidered it. You put the shovel down.", 4000);
  },
  'knife+shovel': function() {
    showMessage("Two perfectly good tools, achieving nothing together. Like most committees.", 3500);
  },
  'cross+honey': function() {
    showMessage("You briefly coat the cross in honey. It doesn't seem more sacred. It does seem stickier. You wipe it off.", 4000);
  },
  'knife+torchLit': function() {
    showMessage("A knife and a lit torch. You look like someone about to do something dramatic. You decide against it.", 3800);
  },
  'bearSkin+needleThread': function() {
    var skinIdx = state.inventory.indexOf('bearSkin');
    if (skinIdx !== -1) { state.inventory[skinIdx] = 'bearClothes'; }
    var threadIdx = state.inventory.indexOf('needleThread');
    if (threadIdx !== -1) { state.inventory.splice(threadIdx, 1); }
    renderInventory();
    showMessage("You spend some time working the skin with the needle and thread, stitching it into something that could pass for clothing if you don't look too closely. It is warm. It will do.", 6000);
  },
};

const COMBINE_FAILURES = [
  "You hold the two items together hopefully. Nothing happens. The items are unmoved.",
  "An ambitious pairing. The result is nothing, delivered with complete indifference.",
  "You try to make something happen between these two. They refuse.",
  "Combining these would require either genius or a very specific set of circumstances. You have neither.",
  "You spend a moment with this. Then another. Then you stop.",
  "These items have nothing to say to each other and say it clearly.",
  "A bold attempt. The boldness was the best part.",
  "Some combinations are written in the stars. This isn't one of them.",
  "The items regard each other with profound mutual disinterest.",
  "You consider the possibilities. The possibilities consider you back and walk away.",
  "Not everything that can be held together should be. This is one of those cases.",
];

// ── Scene data ───────────────────────────────────────────────
//
//  hotspots  x,y,w,h  - % of scene container (1080x590)
//  toggles   x,y      - % top-left; w,h derived from natural image dimensions
//  nav       cx,cy    - % centre of the arrow sprite within the scene
//
// Arrow positions were set with the full 1407x768 image in mind (no cropping).
// Use the Debug tool (press D) to measure hotspot positions visually.

const SCENES = {

  1: {
    bg: 'gfx/scenes/scene1-default.jpg',
    look: "A dead man lies in the field, campfire burning nearby. Flies circle above him in slow, unhurried arcs - professionally engaged. The flowers glow a little in the afternoon light. You've had better mornings. So has the dead man on the ground.",
    hotspots: [
      {
        id: 'handkerchief',
        label: 'Pick up handkerchief',
		oval: { cx: 69.7, cy: 66.9, rx: 2.1, ry: 2.6 },
        visible: function() { return !state.flags.handkerchiefTaken; },
        onClick: function() {
          state.flags.handkerchiefTaken = true;
          pickupItem('handkerchief');
          showMessage("You pick up the white handkerchief from the dead man's pocket.");
          refreshScene();
        }
      },
      {
        id: 'empty-pocket',
        label: "Examine the man's pocket",
        oval: { cx: 68.4, cy: 66.8, rx: 1.4, ry: 1.8 },
        visible: function() { return state.flags.handkerchiefTaken; },
        onClick: function() {
          showMessage("Just an empty pocket now. You already took the handkerchief. There is nothing left here but the lingering guilt of robbing a dead man.", 4000);
        }
      },
      {
        id: 'campfire',
        label: 'Examine campfire',
		oval: { cx: 87.4, cy: 67.2, rx: 4.4, ry: 11.9 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("The fire burns steadily - someone lit this not long ago. It would be very useful for lighting things. A torch, for instance.", 3800);
        },
        onUse: function(item) {
          if (item === 'torchUnlit') {
            var idx = state.inventory.indexOf('torchUnlit');
            state.inventory[idx] = 'torchLit';
            renderInventory();
            flyItemToInventory('torchLit', lastClickPos.x, lastClickPos.y);
            showMessage("You hold the torch to the fire. It catches immediately, as if it had been waiting for exactly this moment.", 4500);
          } else if (item === 'torchLit') {
            showMessage("The torch is already lit. You hold it near the fire anyway, for a moment of solidarity.", 3500);
          } else {
            showMessage("The fire is not interested in what you're holding. It has standards.", 3200);
          }
        }
      },
      {
        id: 'wildflowers',
        label: 'Examine flowers',
        oval: { cx: 40.8, cy: 33.1, rx: 2.3, ry: 4.2 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A stubborn little cluster of wildflowers, pink and yellow, blooming without a care in the world. Nature has no sense of occasion.", 4200);
        }
      },
      {
        id: 'cave-flowers',
        label: 'Examine strange flowers',
        oval: { cx: 39.1, cy: 17.5, rx: 1.9, ry: 5.7 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("These flowers glow with a faint blue light. They lean toward the cave entrance, as if straining to get inside. You decide not to follow their example just yet.", 4800);
        }
      },
      {
        id: 'man-face',
        label: "Examine the man's face",
        oval: { cx: 75.3, cy: 65, rx: 3.4, ry: 5.4 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("He has the face of a man who made at least one very bad decision. His expression is almost peaceful, which is somehow worse.", 4500);
        }
      },
      {
        id: 'man-foot',
        label: "Examine the man's boots",
        x: 43.4, y: 64, w: 3.5, h: 9.3,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Well-worn boots, built for long roads. Whoever this man was, he walked a great distance to end up face-up in a field. You resist the urge to check his size.", 4500);
        }
      },
    ],
    toggles: [
      {
        src:  'gfx/scenes/toggle-scene1-without-handkerchief.png',
        show: function() { return state.flags.handkerchiefTaken; }
      }
    ],
    nav: [
      { dir: 'up',    to: 10, cx: 56, cy: 42 },
	  { dir: 'down',  to: 9, cx: 38, cy: 67 },
      { dir: 'left',  to: 8, cx:  5, cy: 55 },
      { dir: 'enter', to: 2, cx: 27, cy: 55 },
    ]
  },

  2: {
    bg: 'gfx/scenes/scene2-default.jpg',
    look: "A cave lit by a lone flame on the wall. Crystals catch its glow in ways that would be beautiful under literally any other circumstances. The snake on the altar watches you with the energy of someone who owns the place. It probably does.",
    hotspots: [
      {
        id: 'snake',
        label: 'Approach the snake',
polygon: [
  [70.4, 31.3],
  [71.2, 27],
  [74.2, 25.8],
  [74.8, 22.6],
  [73.9, 19.9],
  [74.9, 15],
  [78.3, 13.5],
  [82.2, 15.2],
  [83.7, 20.6],
  [82.9, 29.1],
  [81, 35.3],
  [82.9, 34.3],
  [86, 33],
  [85.4, 29.7],
  [86.9, 25.2],
  [86.8, 31.9],
  [89, 30.6],
  [92.4, 29.6],
  [94.8, 32.5],
  [94.4, 37.5],
  [92.1, 39.4],
  [90.4, 45.5],
  [85.2, 48.9],
  [81.6, 48.4],
  [78.1, 46],
  [75, 46],
  [72.8, 44.8],
  [71.8, 39.7],
  [73.7, 35.7],
  [77.2, 35],
  [79.4, 29.1],
  [80.6, 24],
  [80, 20.1],
  [78.3, 19.2],
  [77.3, 22.8],
  [77.4, 26.4],
  [76.5, 29.1],
  [75.9, 31.3],
  [74.3, 33.5],
  [72.4, 35.5],
  [70.6, 31.4]
],
        visible: function() { return true; },
        onClick: function() {
          var hkIdx = state.inventory.indexOf('handkerchief');
          if (hkIdx !== -1) {
            state.inventory[hkIdx] = 'poisonHandkerchief';
            renderInventory();
            flyItemToInventory('poisonHandkerchief', lastClickPos.x, lastClickPos.y);
            showMessage("You hold out the handkerchief. The snake leans forward - then, with great deliberation, drools a generous glob of venom directly onto the fabric. It settles back with the composed air of a professional. Your handkerchief is now thoroughly poisoned.", 6000);
          } else if (state.inventory.includes('poisonHandkerchief')) {
            showMessage("The snake glances at your dripping handkerchief and gives you a slow, approving blink. Its work here is done. Yours, apparently, is not.", 4000);
          } else {
            showMessage("The snake regards you with calm, golden eyes. It waits. You wait. This continues for an uncomfortable amount of time before you mutually agree to drop the matter.", 4500);
          }
        },
        onUse: function(item) {
          if (item === 'handkerchief') {
            var hkIdx = state.inventory.indexOf('handkerchief');
            state.inventory[hkIdx] = 'poisonHandkerchief';
            renderInventory();
            flyItemToInventory('poisonHandkerchief', lastClickPos.x, lastClickPos.y);
            showMessage("You hold out the handkerchief. The snake leans forward - then, with great deliberation, drools a generous glob of venom directly onto the fabric. It settles back with the composed air of a professional. Your handkerchief is now thoroughly poisoned.", 6000);
          } else if (item === 'poisonHandkerchief') {
            showMessage("The snake glances at the dripping handkerchief and gives you a slow, approving blink. It has already done its part.", 3800);
          } else if (item === 'knife') {
            showMessage("You raise the knife toward the snake. The snake looks at the knife. Then at you. Then at the knife again. Its expression - insofar as a snake has one - suggests it has faced worse and found it wanting. You put the knife away.", 5500);
          } else {
            showMessage("The snake eyes what you're holding with calm, golden disdain. It is not interested.", 3200);
          }
        }
      },
      {
        id: 'altar',
        label: 'Examine stone altar',
        polygon: [
  [55.9, 65.2],
  [69, 58.2],
  [72.7, 57.9],
  [82.5, 64.8],
  [81.4, 69.1],
  [75.2, 74.2],
  [70.5, 74.2],
  [65.6, 75.2],
  [63, 73.1],
  [55.9, 65.7]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A flat stone surface glazed with venom residue. There are all kind of items here. All white ones.", 4500);
        },
        onUse: function(item) {
          if (item === 'handkerchief') {
            showMessage("You lay the handkerchief on the altar. It sits there, white and pristine, among the offerings. The snake takes an immediate interest. This was either a very clever idea or a very stupid one. Possibly both.", 5500);
          } else if (item === 'poisonHandkerchief') {
            showMessage("You place the poisoned handkerchief on the altar. The snake's head swings toward it with the focused attention of a connoisseur. It appears to approve of your work.", 4500);
          } else if (item === 'knife') {
            showMessage("You set the knife on the altar. It looks quite at home among the ceremonial items. Unfortunately, this altar appears to have very specific tastes, and knives are not on the list.", 4500);
          } else if (item === 'torchLit') {
            showMessage("You hold the lit torch over the altar. The venom residue glistens in the firelight. Nothing happens, but it does look quite dramatic. You take a moment to appreciate that.", 4200);
          } else {
            showMessage("You place it on the altar experimentally. The altar considers it. The altar is not interested.", 3200);
          }
        }
      },
      {
        id: 'torch-wall',
        label: 'Examine torch',
        oval: { cx: 29.9, cy: 24.6, rx: 2.5, ry: 10.6 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A sturdy torch, burning steadily despite the cave air. You consider taking it, but it's the only thing between you and complete darkness in here. Some torches are better left where they are.", 4500);
        },
        onUse: function(item) {
          if (item === 'torchUnlit') {
            showMessage("You press your torch against the cave flame. It catches for a moment - then gutters out. The fire here burns with a strange blue tinge that doesn't quite behave like normal fire. Some flames, it seems, are not interested in sharing.", 6000);
          } else {
            showMessage("You hold that near the torch. The torch is not impressed.", 3000);
          }
        }
      },
      {
        id: 'stone-face',
        label: 'Examine carved stone',
        oval: { cx: 5.4, cy: 64.2, rx: 5.1, ry: 16.8 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A stone face, green with moss and old beyond reckoning. Its expression is difficult to read. 'Unimpressed' seems closest. You get the feeling it has seen better adventurers than you, and outlasted all of them.", 5000);
        }
      },
      {
        id: 'pottery',
        label: 'Examine broken pottery',
        oval: { cx: 17.2, cy: 62.4, rx: 6.5, ry: 7.4 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("Terracotta jars, shattered across the cave floor. Whatever they once held - wine, oil, someone's optimism - it's long gone. The cave has a way of doing that to things.", 4200);
        }
      },
      {
        id: 'skeleton',
        label: 'Examine remains',
        x: 23.2, y: 58.6, w: 7.5, h: 8.1,
        visible: function() { return true; },
        onClick: function() {
          showMessage("A skeleton, long picked clean. Whoever this was, they made it this far and no further. You search for valuables and find only the timeless lesson that the cave is not to be trifled with.", 4800);
        }
      },
      {
        id: 'purple-plants',
        label: 'Examine strange plants',
        x: 8.8, y: 35.3, w: 6.3, h: 9.7,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Odd, rubbery plants in a deep purple, growing where no light reaches. They look like they'd taste terrible, and they probably would. You leave them to their business.", 4000);
        }
      },
      {
        id: 'blue-crystals',
        label: 'Examine crystals',
        x: 9.5, y: 11.8, w: 4.4, h: 13.7,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Crystalline formations pulsing with a faint blue light, as if something alive decided one day to simply become a mineral instead. You can feel a low hum through your fingertips. They are beautiful and deeply unsettling.", 5000);
        }
      },
      {
        id: 'ceiling-glow',
        label: 'Look up',
        x: 63, y: 16.4, w: 5.7, h: 11.4,
        visible: function() { return true; },
        onClick: function() {
          showMessage("The cave ceiling is thick with glowing teal growths - somewhere between plant and fungus, pulsing gently like a slow breath. The cave is alive in a way you find faintly embarrassing to be impressed by.", 4500);
        }
      },
    ],
    toggles: [],
    nav: [
      { dir: 'up', to: 1, cx: 47, cy: 40 },
    ]
  },

  8: {
    bg: 'gfx/scenes/scene8-default.png',
    look: function() {
      if (state.flags.honeyPoisoned || !state.inventory.includes('honey') && state.flags.beesGone)
        return "The tree stands quietly. The hive has been emptied and the bees have drifted back - circling a honeycomb that has nothing left to offer them. Pollen drifts lazily from the canopy.";
      if (state.flags.beesGone)
        return "The smoke has done its work. The bees are gone and the hive hangs open. Pollen still drifts from the canopy, unbothered by the recent drama.";
      return "A grand old tree with a beehive that hums with quiet industry. Bees drift around it in lazy orbits. They have no idea what is coming. Neither, frankly, do you.";
    },
    hotspots: [
      {
        id: 'beehive',
        label: 'Examine beehive',
        oval: { cx: 37.1, cy: 46.2, rx: 3.8, ry: 9.5 },
        visible: function() { return !state.flags.beesGone && !state.inventory.includes('honey'); },
        onClick: function() {
          if (!state.inventory.includes('torchLit')) {
            showMessage("The bees are in a foul mood and there are hundreds of them. You'd need something to smoke them out first.", 4500);
          } else {
            var torchIdx = state.inventory.indexOf('torchLit');
            if (torchIdx !== -1) state.inventory.splice(torchIdx, 1);
            state.flags.beesGone = true;
            refreshScene();
            renderInventory();
            showMessage("You hold the torch near the hive. The bees pour out in an angry cloud - then think better of it and disperse into the field, deeply unimpressed. The hive hangs still and undefended.", 5500);
          }
        },
        onUse: function(item) {
          if (item === 'torchLit') {
            var torchIdx = state.inventory.indexOf('torchLit');
            if (torchIdx !== -1) state.inventory.splice(torchIdx, 1);
            state.flags.beesGone = true;
            refreshScene();
            renderInventory();
            showMessage("You hold the torch near the hive. The bees pour out in an angry cloud - then think better of it and disperse into the field, deeply unimpressed. The hive hangs still and undefended.", 5500);
          } else if (item === 'knife') {
            showMessage("You raise the knife toward the hive. Several hundred bees turn to look at you. You lower the knife. Some decisions make themselves.", 4500);
          } else {
            showMessage("The bees are not interested in what you're holding. They are interested in your continued absence.", 3500);
          }
        }
      },
      {
        id: 'beehive-open',
        label: 'Take honey',
        oval: { cx: 37.1, cy: 46.2, rx: 3.8, ry: 9.5 },
        visible: function() { return state.flags.beesGone && !state.inventory.includes('honey'); },
        onClick: function() {
          showMessage("You scoop out a generous portion of honey. It smells wonderful. You resist tasting it.", 3800);
          state.flags.beesGone = false;
          pickupItem('honey');
          renderSceneEffects(8);
        },
        onUse: function(item) {
          if (item === 'knife') {
            showMessage("You consider cutting into the hive with the knife. The bees are gone, so at least you'd survive it. You'd still end up with a broken knife and structural honey. You reach in with your hand instead.", 5000);
          } else {
            showMessage("The hive is undefended and ready. Your hands are the appropriate tool for this.", 3200);
          }
        }
      },
      {
        id: 'beehive-taken',
        label: 'Examine empty hive',
        oval: { cx: 37.1, cy: 46.2, rx: 3.8, ry: 9.5 },
        visible: function() { return state.inventory.includes('honey'); },
        onClick: function() {
          showMessage("The bees have reorganised and reclaimed their hive with impressive speed. You are no longer welcome here. The bees make this clear.", 4000);
        },
        onUse: function(item) {
          if (item === 'knife') {
            showMessage("You brandish the knife at the hive. The bees are back and fully operational. They do not flinch. You do.", 3800);
          } else {
            showMessage("You're not getting back in there. The bees have made that abundantly clear.", 3200);
          }
        }
      },
      {
        id: 'tree',
        label: 'Examine the tree',
        polygon: [
  [35.4, 66.9],
  [45.6, 57],
  [47.5, 49.6],
  [48.2, 48.9],
  [50, 41.6],
  [48.2, 38.4],
  [44.6, 30.1],
  [38.8, 27.9],
  [34.1, 27.7],
  [31.8, 29.7],
  [30, 29.2],
  [28, 27.4],
  [26.4, 28.6],
  [24, 27.7],
  [20.9, 29.2],
  [18.1, 27.2],
  [18.3, 19.2],
  [21.7, 12.5],
  [25.7, 12.8],
  [31.1, 17.7],
  [33.5, 22.6],
  [37.3, 24.3],
  [41.9, 24.7],
  [44.4, 24.2],
  [46.6, 28.2],
  [50.4, 29.4],
  [48.8, 24.3],
  [45.6, 19.7],
  [41.9, 19.7],
  [38.2, 13.1],
  [34.8, 13.8],
  [33, 12.5],
  [30, 8.7],
  [26.9, 9.4],
  [24.5, 7.5],
  [22.1, 5],
  [21.2, 1.9],
  [86.2, 0.6],
  [84.9, 7.2],
  [80.7, 11.9],
  [74.8, 12.6],
  [76.9, 15.5],
  [79.8, 17.5],
  [79.9, 21.8],
  [77.2, 22.8],
  [72, 21.4],
  [70.9, 23.3],
  [74.8, 26.7],
  [71.9, 27.9],
  [68.1, 28.9],
  [64.4, 24.2],
  [61.6, 29.6],
  [60.9, 37.5],
  [63.5, 35.8],
  [64.4, 32.5],
  [67.1, 32.3],
  [68.1, 37.2],
  [66.8, 40.1],
  [65.5, 38.6],
  [63.7, 38.9],
  [61.9, 41.3],
  [60.1, 47.4],
  [58.9, 53.3],
  [59.2, 57.2],
  [61.7, 58.4],
  [62.8, 61.8],
  [66.3, 64.7],
  [63.9, 65],
  [62.4, 64.2],
  [61.8, 68.1],
  [63.1, 70.4],
  [62.3, 70.9],
  [55.3, 66.2],
  [52.6, 68.7],
  [49.4, 71.9],
  [44.8, 74.5],
  [46.9, 70.9],
  [48.1, 68.2],
  [49.4, 67.7],
  [49, 65.3],
  [44.4, 67.2],
  [40.4, 68.7],
  [43.1, 65.8],
  [41.5, 63.8],
  [35.7, 66.7]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("An ancient tree, gnarled and vast, with roots that grip the earth like an argument that will never be resolved. It has survived things you cannot imagine. It is not impressed that you are here.", 4800);
        }
      },
      {
        id: 'rocks-left',
        label: 'Examine rocks',
        oval: { cx: 4.2, cy: 73.8, rx: 3.9, ry: 15.8 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("Large mossy rocks, ancient and unhurried. Perfectly good rocks. Nothing under them worth checking. You checked anyway.", 3500);
        }
      },
      {
        id: 'wildflowers',
        label: 'Examine wildflowers',
        oval: { cx: 86.6, cy: 64.6, rx: 5.3, ry: 4.7 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A cheerful scatter of yellow and pink flowers across the field, completely unaware that anything unusual is happening. A fine life, if you can get it.", 3800);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/toggle-scene8-without-bees.png',
        show: function() { return state.flags.beesGone; }
      }
    ],
    nav: [
      { dir: 'right', to: 1,  cx: 90, cy: 48 },
      { dir: 'down',  to: 6,  cx: 70, cy: 71 },
	  { dir: 'up',    to: 3,  cx: 70, cy: 48 },
    ]
  },

  3: {
    bg: 'gfx/scenes/scene3-default.jpg',
    look: "A pleasant island cottage. Whoever lived here has their life together in a way you find quietly intimidating.",
    hotspots: [
      {
        id: 'shovel',
        label: 'Pick up shovel',
        x: 37.8, y: 46, w: 4.6, h: 21.2,
        visible: function() { return !state.flags.shovelTaken; },
        onClick: function() {
          state.flags.shovelTaken = true;
          pickupItem('shovel');
          showMessage("You take the shovel. It's heavier than it looks - the kind built to last, not to impress. Someone left it leaning here like they expected to be back shortly. They were not.", 5000);
        }
      },
      {
        id: 'mailbox',
        label: 'Examine postbox',
        oval: { cx: 72.9, cy: 51.4, rx: 6.9, ry: 8.1 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("The postbox reads 'MR. NELSON' in neat painted letters. It is full of letters, none of which are for you. You resist the urge to read them.", 4000);
        },
        onUse: function(item) {
          if (item === 'knife') {
            showMessage("You press the knife against the postbox, looking for a gap to pry it open. Then you notice it has a door. With a handle. Which is not locked. You put the knife away.", 5000);
          } else {
            showMessage("MR. NELSON's postbox is unmoved by what you're holding.", 3000);
          }
        }
      },
      {
        id: 'climbing-flowers',
        label: 'Examine climbing flowers',
        x: 31.7, y: 27.9, w: 4.1, h: 37.6,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Vines have climbed the entire face of the house, studded with small flowers in pink, blue, and yellow. They have been growing here for years. The house seems to have made its peace with it.", 4500);
        }
      },
      {
        id: 'window-left',
        label: 'Examine window',
        polygon: [
  [18.5, 32.3],
  [22, 31.4],
  [21.9, 21.8],
  [18.4, 22.6],
  [18.4, 32.1]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A leaded window, the glass old enough to have developed its own opinions about light. The room inside is dark. Nothing moves.", 3800);
        },
        onUse: function(item) {
          if (item === 'torchLit') {
            showMessage("You hold the torch up to the glass. The flame reflects back at you from the dark interior. If there's anything in there, it now knows exactly where you are.", 4500);
          } else {
            showMessage("The window stares back impassively. It has seen stranger things than you and whatever you're holding.", 3200);
          }
        }
      },
      {
        id: 'window-right',
        label: 'Examine window',
        x: 43.5, y: 21.1, w: 3.5, h: 12.2,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Another window, this one slightly ajar at the top. A curtain shifts faintly in the draft. Either the wind, or something that would prefer you didn't notice it.", 4200);
        },
        onUse: function(item) {
          if (item === 'torchLit') {
            showMessage("You raise the torch toward the open gap at the top. The curtain inside billows toward the flame, then pulls sharply back. You step away from the window and pretend that didn't unsettle you.", 5000);
          } else {
            showMessage("The window is slightly ajar. It is not ajar enough to be useful, and exactly ajar enough to be unsettling.", 3500);
          }
        }
      },
      {
        id: 'garden-flowers',
        label: 'Examine garden flowers',
        x: 57.1, y: 50.6, w: 2.9, h: 10.5,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Purple wildflowers in a small garden bed that has gone somewhat feral. Someone planted these deliberately once. That was a while ago.", 3800);
        }
      },
      {
        id: 'fence',
        label: 'Examine fence',
        x: 53.9, y: 62.6, w: 12.3, h: 10.5,
        visible: function() { return true; },
        onClick: function() {
          showMessage("A low wooden fence, charmingly wonky. One section has given up entirely and lies flat on the ground. The gate hangs open. Mr Nelson was not, it seems, a man who worried about keeping things out.", 4800);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/toggle-scene3-without-shovel.png',
        show: function() { return state.flags.shovelTaken; }
      }
    ],
    nav: [
      { dir: 'down',    to: 8, cx: 84, cy: 68 },
      { dir: 'enter',   to: 4, cx: 47, cy: 67 },
	  { dir: 'right',   to: 10, cx: 87, cy: 46 },
    ]
  },

  4: {
    bg: 'gfx/scenes/scene4-default.jpg',
    look: "A cozy interior. A fire crackles in the hearth, its light shifting warmly across the walls. Nice enough that you almost forget there's a painting hung with suspicious care.",
    hotspots: [
      {
        id: 'painting',
        label: 'Examine the painting',
        polygon: [
  [40.5, 21.1],
  [62.9, 22.8],
  [63.1, 51.3],
  [40.5, 51.6],
  [40.7, 20.9]
],
        visible: function() { return !state.flags.pictureMoved; },
        onClick: function() {
          showMessage("An old oil painting. The words \"Urdar\" and \"Moon\" pops into your head for some reason. You try to shift it but it won't budge - sealed to the wall by years of damp and grime. Something sharp might work it loose.", 5000);
        },
        onUse: function(item) {
          if (item === 'knife') {
            state.flags.pictureMoved = true;
            refreshScene();
            showMessage("You work the knife around the edge of the frame, breaking the seal of old paint and damp. The painting comes free. Behind it, pinned to the stone, is a handwritten scroll.", 5500);
          } else {
            showMessage("That won't help work the painting loose. Something with a sharp edge would.", 3200);
          }
        }
      },
      {
        id: 'scroll',
        label: 'Read the scroll',
        polygon: [
  [47, 22.1],
  [48, 48.9],
  [53.1, 48.4],
  [59, 49.2],
  [59.2, 45.2],
  [58, 45.2],
  [58.3, 27.2],
  [59.3, 26.2],
  [59, 22.5],
  [54.1, 22.6],
  [47.7, 21.8]
],
        visible: function() { return state.flags.pictureMoved; },
        onClick: function() {
          state.flags.messageRead = true;
          navigate(5);
        }
      },
      {
        id: 'painting-leaning',
        label: 'Examine the painting',
        polygon: [
  [64.7, 76.4],
  [63.6, 52.3],
  [44.6, 54],
  [45.9, 77],
  [64.4, 76.5]
],
        visible: function() { return state.flags.pictureMoved; },
        onClick: function() {
          showMessage("The painting shows a stone room with a Viking. Almost like a completely different game. The words \"Urdar\" and \"Moon\" pops into your head. Strange!", 5000);
        }
      },
      {
        id: 'fireplace',
        label: 'Examine fireplace',
        polygon: [
  [83.3, 50.9],
  [96.5, 52.3],
  [96.1, 75.2],
  [83.1, 70.9],
  [83, 51.3]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A generous fireplace, well-stoked. The fire has been burning long enough to have opinions. The room is warm in a way that makes you briefly forget everything outside.", 4200);
        }
      },
      {
        id: 'mantelpiece',
        label: 'Examine mantelpiece',
        polygon: [
  [75.1, 38.4],
  [99.5, 34.7],
  [99.5, 42.1],
  [75.3, 43.5],
  [75.3, 38.6]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("Several glass bottles in amber and yellow. Some of the bottles still have liquid in them. You decide not to drink anything that belonged to someone who left in a hurry.", 4800);
        }
      },
      {
        id: 'window',
        label: 'Examine window',
        x: 20.2, y: 32.8, w: 9.2, h: 17.3,
        visible: function() { return true; },
        onClick: function() {
          showMessage("A leaded window, the outside slightly fogged. The garden is visible through it - overgrown and quiet. The house has been empty for some time. The house knows it.", 4200);
        }
      },
      {
        id: 'bed',
        label: 'Examine bed',
        polygon: [
  [14.4, 52.5],
  [14.2, 55.7],
  [8.8, 59.9],
  [8.6, 59.9],
  [8.3, 61.1],
  [8.1, 67.7],
  [9.3, 68.6],
  [9.3, 64.8],
  [16.3, 64.3],
  [16.6, 67.9],
  [17.8, 67.9],
  [17.9, 64.2],
  [20.1, 59.6],
  [20, 62.1],
  [20.9, 61.9],
  [20.7, 52.5],
  [14.6, 52.6]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A narrow bed, neatly made - the kind of tidiness that becomes a habit when you live alone. Whoever slept here was not in a rush when they left. That is either reassuring or worrying. You cannot decide which.", 5000);
        }
      },
      {
        id: 'rope',
        label: 'Examine rope',
        x: 66.3, y: 62.6, w: 4.7, h: 5.1,
        visible: function() { return true; },
        onClick: function() {
          showMessage("A coil of sturdy rope, hung with the care of someone who knew it would be needed again. It's long enough to be useful and thick enough to be trusted.", 4500);
        }
      },
      {
        id: 'backpack',
        label: 'Examine backpack',
        x: 71.4, y: 59.2, w: 6, h: 10.8,
        visible: function() { return true; },
        onClick: function() {
          showMessage("A well-worn leather backpack, the kind that has been everywhere and shows it. The straps are intact, the buckles solid. Mr Nelson packed for journeys that meant something. You wonder if he came back from the last one.", 5000);
        }
      },
      {
        id: 'needle-thread',
        label: 'Take needle and thread',
        x: 26.1, y: 50.3, w: 2.7, h: 6.3,
        visible: function() { return !state.flags.needleThreadTaken; },
        onClick: function() {
          state.flags.needleThreadTaken = true;
          pickupItem('needleThread');
          refreshScene();
          showMessage("A needle threaded and ready, sitting on the table as if someone had meant to come back to it. You take it.", 4000);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/toggle-scene4-moved-picture.png',
        show: function() { return state.flags.pictureMoved; }
      },
      {
        src: 'gfx/scenes/toggle-scene4-thread-on-table.png',
        show: function() { return !state.flags.needleThreadTaken; }
      }
    ],
    nav: [
      { dir: 'left', to: 3, cx: 6, cy: 52 },
    ]
  },

  5: {
    bg: 'gfx/scenes/scene5-default.jpg',
    look: "An old scroll, revealed behind the painting. Dust motes drift in the air, stirred up by your searching. Someone went to considerable trouble to hide this. You hope it says something useful and not just a shopping list.",
    hotspots: [
      {
        id: 'scroll-full',
        label: 'Read the scroll',
        polygon: [
  [26.2, 9.4],
  [42.7, 13],
  [47.7, 15],
  [49.9, 17.7],
  [51.7, 20.1],
  [53.8, 19.1],
  [55.8, 16.7],
  [62.7, 17.7],
  [72.4, 20.8],
  [72.1, 35.7],
  [69.5, 39.9],
  [71.2, 40.1],
  [72.3, 46],
  [71.8, 61.3],
  [71, 64.8],
  [69.9, 66.5],
  [71.3, 68.6],
  [71.7, 75],
  [25.9, 74.2],
  [26.1, 70.3],
  [27, 65.2],
  [26.1, 63.3],
  [26.7, 54.2],
  [27.5, 50.9],
  [26.2, 48.6],
  [26.4, 40.8],
  [26.2, 37.5],
  [28.1, 35],
  [26.4, 33.1],
  [26.5, 27.7],
  [28.2, 25.5],
  [26.3, 23.3],
  [26.2, 19.6],
  [27.3, 18.4],
  [26, 16.7],
  [26.4, 9.4]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("Most of the text is written in an old script you cannot read. But one line stands out, clear as day: 'You have to be brave to search for my grave.' Below it, a signature - Herman Nelson.", 6500);
        }
      },
      {
        id: 'wax-seal',
        label: 'Examine wax seal',
        oval: { cx: 52.1, cy: 11.9, rx: 4.4, ry: 8.1 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A red wax seal, stamped with a symbol you half-recognise - a cross inside a circle. It has been pressed carefully, by someone who considered this document worth sealing properly.", 4500);
        }
      },
      {
        id: 'mushrooms',
        label: 'Examine mushrooms',
        oval: { cx: 83.1, cy: 8.5, rx: 3.8, ry: 7 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("Small mushrooms growing from the wall beside the frame. They have no business being there. They are there anyway. Life finds a way, especially the parts of it you didn't invite.", 4200);
        }
      },
      {
        id: 'lantern',
        label: 'Examine lantern',
        polygon: [
  [99.6, 63.5],
  [95.7, 62.3],
  [96, 59.6],
  [96.6, 59.6],
  [96.5, 44.7],
  [95.6, 44.7],
  [95.6, 41.9],
  [96.2, 41.9],
  [99.4, 37.5],
  [98.5, 34.3],
  [98.8, 30.8],
  [98.7, 27.4],
  [99.4, 25.7],
  [99.7, 32.1],
  [99.5, 63.3]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A small oil lantern, still lit - its flame steady and unhurried. Someone kept this burning. The oil should have run out long ago. You decide not to pursue that thought.", 4500);
        }
      },
    ],
    toggles: [],
    nav: [
      { dir: 'left', to: 4, cx: 5, cy: 50 },
    ]
  },

  9: {
    bg: 'gfx/scenes/scene9-default.jpg',
    look: "Ancient ruins, worn smooth by time and weather. Purple crystals catch what little light reaches the ground. Someone left a torch and a knife here - either very helpful or a trap. Probably helpful. Maybe.",
    hotspots: [
      {
        id: 'torch',
        label: 'Take the torch',
        x: 31.2, y: 17.7, w: 4.1, h: 25.9,
        visible: function() { return !state.flags.torchTaken; },
        onClick: function() {
          state.flags.torchTaken = true;
          pickupItem('torchUnlit');
          showMessage("You pull the torch from its bracket. It's unlit, but solidly built - the kind that was meant to be used, not just mounted for atmosphere.", 4500);
        }
      },
      {
        id: 'torch-taken',
        label: 'Examine torch bracket',
        x: 29.6, y: 26.5, w: 4.5, h: 11.7,
        visible: function() { return state.flags.torchTaken; },
        onClick: function() {
          showMessage("The empty bracket juts from the stone wall, stripped of purpose. It held that torch for who knows how long. Now it holds nothing. There is a lesson here, but you are too busy to find it.", 4500);
        }
      },
      {
        id: 'stone-arch',
        label: 'Examine the archway',
        polygon: [
  [59.3, 55.5],
  [51.7, 60.1],
  [51.2, 63.5],
  [79.6, 69.9],
  [84.4, 63],
  [84.3, 59.2],
  [59.3, 55.5]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A stone archway carved with symbols you don't recognise, though they have the air of something that once meant something important. The stones are fitted without mortar and have not moved in centuries. Whoever built this knew what they were doing.", 5200);
        }
      },
      {
        id: 'knife',
        label: 'Take the knife',
        x: 60.6, y: 56.2, w: 16.7, h: 8,
        visible: function() { return !state.flags.knifeTaken; },
        onClick: function() {
          state.flags.knifeTaken = true;
          pickupItem('knife');
          showMessage("You pick up the knife. The blade is old but sharp - someone kept it that way. You choose not to ask why they left it behind.", 4000);
        }
      },
      {
        id: 'knife-taken',
        label: 'Examine stone bench',
        polygon: [
  [59.3, 55.5],
  [51.7, 60.1],
  [51.2, 63.5],
  [79.6, 69.9],
  [84.4, 63],
  [84.3, 59.2],
  [59.3, 55.5]
],
        visible: function() { return state.flags.knifeTaken; },
        onClick: function() {
          showMessage("A flat stone slab, worn smooth in the middle from long use. Whatever ceremonies happened here, the knife was central to them. You have the knife now. You are not sure how you feel about that.", 4800);
        }
      },
      {
        id: 'purple-crystals',
        label: 'Examine crystals',
        x: 38.3, y: 56.9, w: 7.3, h: 10.8,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Clusters of deep purple crystals pushing up through the old stone like they have every right to be there. They hum with a frequency that makes your back teeth ache. You back away slightly.", 4200);
        }
      },
      {
        id: 'blue-crystal-arch',
        label: 'Examine glowing crystal',
        x: 37.5, y: 11.9, w: 2.7, h: 11,
        visible: function() { return true; },
        onClick: function() {
          showMessage("A single blue crystal, taller than the rest, growing straight up from the arch. It pulses gently. You get the feeling it is watching you. You get a further feeling that it is not worried.", 4200);
        }
      },
      {
        id: 'background-ruins',
        label: 'Look at the ruins',
        oval: { cx: 49.7, cy: 36.4, rx: 7.8, ry: 8.7 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("More arches and collapsed walls stretching into the distance - the remains of something that was once substantial. A city, perhaps, or a temple. Now it is mostly an argument for keeping up with maintenance.", 4500);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/toggle-scene9-without-knife.png',
        show: function() { return state.flags.knifeTaken; }
      },
      {
        src: 'gfx/scenes/toggle-scene9-without-torch.png',
        show: function() { return state.flags.torchTaken; }
      },
    ],
    nav: [
      { dir: 'up',   to: 1, cx: 62, cy: 31 },
      { dir: 'left', to: 6, cx:  5, cy: 50 },
    ]
  },

  10: {
    bg: 'gfx/scenes/scene10-default.jpg',
    look: function() {
      if (state.flags.bearSkinTaken) return "The bear's remains. You try not to think too hard about what you just did. At least you'll be warm.";
      if (state.flags.bearDead) return "The bear is dead. You feel a complicated mixture of relief and guilt. Mostly relief.";
      return "A large bear. You see it. The bear sees you. You could play this staring contest forever. Let's not.";
    },
    hotspots: [
      {
        id: 'bear',
        label: 'Approach the bear',
        oval: { cx: 58.9, cy: 45.5, rx: 9.2, ry: 19.8 },
        visible: function() { return !state.flags.bearDead; },
        onClick: function() {
          showMessage("An enormous brown bear, not looking too happy. It has noticed you. It has decided you are not worth the effort - for now. You suspect this is conditional.", 5000);
        },
        onUse: function(item) {
          if (item === 'poisonedHoney') {
            var honeyIdx = state.inventory.indexOf('poisonedHoney');
            if (honeyIdx !== -1) state.inventory.splice(honeyIdx, 1);
            state.flags.bearDead = true;
            refreshScene();
            renderInventory();
            showMessage("You hold out the honey. The bear sniffs once, then eats the entire portion in a single movement. It sits back. Then it lies down. Then it is very still. The honey has done its work.", 6500);
          } else if (item === 'honey') {
            showMessage("You hold out the honey. The bear's eyes fix on it immediately. It lurches forward - not to eat politely, but to take everything, including your arm. You retreat at speed. The bear does not give chase, but makes clear it considers this unfinished business. You cannot get close enough to hand it anything without something to slow it down first.", 6500);
          } else if (item === 'knife') {
            showMessage("You consider attacking the bear with the knife. The bear considers you. The bear is larger than the knife by a significant margin. You put the knife away with the quiet dignity of someone making a very good decision.", 5500);
          } else if (item === 'torchLit') {
            showMessage("You thrust the lit torch toward the bear. The bear looks at the flame. Then at you. Then it takes a slow step forward. It has seen fire before. It is not impressed by fire. You back away.", 5000);
          } else if (item === 'torchUnlit') {
            showMessage("You brandish the unlit torch at the bear. It is a stick. The bear knows it is a stick. You know the bear knows it is a stick. This is a low point.", 4500);
          } else if (item === 'shovel') {
            showMessage("You raise the shovel. The bear tilts its head slightly, the way a dog does when it hears a strange sound - except the bear weighs four hundred pounds and you are holding a garden implement. You lower the shovel.", 5000);
          } else if (item === 'handkerchief') {
            showMessage("You wave the handkerchief at the bear. It is white. The bear is not a bull. This does not work on bears. The bear stares at you with an expression that is difficult to interpret as anything other than pity.", 4800);
          } else if (item === 'poisonHandkerchief') {
            showMessage("You wave the poisoned handkerchief at the bear. The bear sniffs it. Its expression, insofar as a bear has one, suggests it finds the smell deeply suspicious. It does not eat it. Bears, it turns out, have some survival instincts.", 5000);
          } else {
            showMessage("The bear watches what you're doing with the calm detachment of something that could end you without inconvenience.", 3500);
          }
        }
      },
      {
        id: 'bear-dead',
        label: 'Examine the bear',
        oval: { cx: 62.2, cy: 54.7, rx: 10.7, ry: 16.9 },
        visible: function() { return state.flags.bearDead && !state.flags.bearSkinTaken; },
        onClick: function() {
          showMessage("The bear lies still, enormous and dignified even in death. Its fur is thick and dense. You are a bit jealous.", 5000);
        },
        onUse: function(item) {
          if (item === 'knife') {
            state.flags.bearSkinTaken = true;
            pickupItem('bearSkin');
            showMessage("You work carefully with the knife. It takes longer than you'd like and you try not to think too hard about what you're doing. When it's done, you have a large, warm bearskin. You try to feel practical about this.", 6000);
          } else {
            showMessage("The bear is not going anywhere. Take your time. Use the right tool.", 3200);
          }
        }
      },
      {
        id: 'bear-remains',
        label: 'Examine the remains',
        oval: { cx: 62.2, cy: 57.8, rx: 10.1, ry: 9.6 },
        visible: function() { return state.flags.bearSkinTaken; },
        onClick: function() {
          showMessage("What's left of the bear. You've taken what you needed. You don't want to think about what you did. You don't linger.", 3200);
        }
      },
      {
        id: 'trees',
        label: 'Examine the trees',
        oval: { cx: 42.4, cy: 40.2, rx: 7.6, ry: 11.8 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A line of trees at the edge of the field - old, heavy, indifferent. They have watched many things happen in this field. They are not going to share what they know.", 4200);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/scene10-deadbear.jpg',
        show: function() { return state.flags.bearDead && !state.flags.bearSkinTaken; }
      },
      {
        src: 'gfx/scenes/scene10-deadbear-skinned.jpg',
        show: function() { return state.flags.bearSkinTaken; }
      }
    ],
    nav: [
      { dir: 'down', to: 1, cx: 48, cy: 70 },
      { dir: 'left', to: 3, cx:  5, cy: 50 },
	  { dir: 'right', to: 11, cx:  95, cy: 50 },
    ]
  },

  11: {
    bg: 'gfx/scenes/scene11-default.jpg',
    look: "The base of the mountain. Fine snowflakes drift down from the heights - not enough to settle, just enough to remind you that it gets worse from here. The mountain itself towers above with the quiet arrogance of something that has been here much longer than you and knows it.",
    hotspots: [
      {
        id: 'mountain-face',
        label: 'Examine the mountain',
        x: 27.9, y: 1.1, w: 35.9, h: 36.8,
        visible: function() { return true; },
        onClick: function() {
          showMessage("The mountain rises above you, vast and indifferent. The upper slopes are lost in cloud. Whatever is up there has been waiting a long time. It can wait a little longer.", 5000);
        }
      },
      {
        id: 'tree',
        label: 'Examine the tree',
        oval: { cx: 60.6, cy: 58.7, rx: 4.2, ry: 6.8 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A lone small tree at the foot of the mountain, bent permanently sideways by decades of wind coming off the slopes. It has survived by committing fully to being out of the way. A reasonable strategy.", 5000);
        }
      },
    ],
    toggles: [],
    nav: [
      { dir: 'left', to: 10, cx: 5, cy: 50 },
      { dir: 'up', to: 12, cx: 50, cy: 60, onClick: function() {
        if (state.inventory.includes('bearClothes')) {
          navigate(12);
        } else {
          showMessage("The path winds upward into the mountain, and the air coming down it is brutal - the kind of cold that ends things. You would not survive ten minutes up there dressed as you are. You need something warmer. Much warmer.", 6000);
        }
      }},
    ]
  },

  6: {
    bg: 'gfx/scenes/scene6-default.jpg',
    look: "A graveyard. Fireflies drift between the headstones in slow arcs, and a low fog clings to the ground as if it has nowhere better to be. Quiet, overgrown, and full of people who are no longer anyone's problem. You scan the names. One of them might still be yours.",
    hotspots: [
      {
        id: 'grave-caldwell',
        label: 'Read gravestone',
        oval: { cx: 21.5, cy: 58.2, rx: 6.5, ry: 11 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("JAMES CALDWELL. 'A man of principle. The principle being, broadly, that James Caldwell should have more things. He was largely successful at this. Then suddenly and comprehensively not.'", 5000);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("James Caldwell spent his life accumulating property. He would have had fourteen opinions about you digging on it. Somehow you feel all fourteen of them. You put the shovel down.", 5000);
        }
      },
      {
        id: 'grave-evans',
        label: 'Read gravestone',
        oval: { cx: 43.1, cy: 44.7, rx: 4.6, ry: 4.2 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("CATHERINE EVANS. 'She was told not to feed the wolves. She felt this advice did not apply to her specifically. It did. The wolves were grateful.'", 4800);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("Catherine Evans ignored clear advice and fed the wolves. You are about to ignore the clear advice that this is the wrong grave. You notice the parallel and stop.", 4800);
        }
      },
      {
        id: 'grave-davis',
        label: 'Read gravestone',
        oval: { cx: 46.7, cy: 56.4, rx: 4.1, ry: 8.2 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("ELEANOR DAVIS. 'She outlived three husbands, two feuds, and one fire that the official record describes as accidental. Eleanor always said the official record was wrong about most things.'", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("You raise the shovel over Eleanor Davis's grave. There are eleven years of her opinions in that soil. You would rather not release them. You lower the shovel.", 4800);
        }
      },
      {
        id: 'grave-vance',
        label: 'Read gravestone',
        oval: { cx: 54.7, cy: 44.2, rx: 4, ry: 4 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("ARTHUR VANCE. 'He went looking for adventure and found it immediately. Adventure was not what he had imagined. He had imagined it would take longer to find and that he would be more prepared.'", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("Arthur Vance rushed into things without being prepared. You lift the shovel and notice you are doing exactly that. You put it down. You are better than Arthur Vance. Marginally.", 5000);
        }
      },
      {
        id: 'grave-parker',
        label: 'Read gravestone',
        oval: { cx: 61.3, cy: 56.4, rx: 5.2, ry: 8.7 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("THE PARKER FAMILY. Thomas Parker and Eleanor Parker. 'Together in life, together in death, and based on the positioning of these stones, still not quite facing the same direction. Some things you take with you.'", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("There are two of them in there and they are, per the stone, still not facing the same direction. You do not want to get involved in whatever is happening in that grave. You back away slowly.", 5000);
        }
      },
      {
        id: 'grave-reid',
        label: 'Read gravestone',
        oval: { cx: 66.9, cy: 44.9, rx: 4.1, ry: 4.8 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("MARGARET REID. 'She kept bees. She was allergic to bees. She said it built character. The bees built a very dramatic Tuesday afternoon and Margaret built nothing further after that.'", 5000);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("Margaret Reid ignored a known allergy and kept bees anyway. You are standing in front of the wrong grave with a shovel. You have learned from Margaret. Barely, but enough.", 5000);
        }
      },
      {
        id: 'grave-julia-reed',
        label: 'Read gravestone',
        x: 0, y: 0, w: 0, h: 0,
        visible: function() { return true; },
        onClick: function() {
          showMessage("JULIA REED. 'She claimed to have no regrets. An investigation into this claim found seventeen regrets, four outstanding debts, and one goat that no one has been able to account for.'", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("You move to dig up Julia Reed. Then you remember the seventeen regrets and the unaccounted-for goat. Whatever is in that grave, you are not confident it is only Julia Reed. You step back.", 5000);
        }
      },
      {
        id: 'grave-moore',
        label: 'Read gravestone',
        oval: { cx: 80.9, cy: 47, rx: 3.1, ry: 4.4 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("SAMUEL MOORE. 'A good man, by all accounts. We could not locate anyone with a more specific account. Universally regarded. Vaguely remembered. A good man, though. Almost certainly.'", 5000);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("Samuel Moore was, by all accounts, a good man. No one had specifics. You don't either, including any specific reason to dig here. You leave him to his vague goodness.", 4800);
        }
      },
      {
        id: 'grave-wright',
        label: 'Read gravestone',
        oval: { cx: 90.2, cy: 68.6, rx: 7, ry: 9.7 },
        visible: function() { return !state.flags.graveDug; },
        onClick: function() {
          showMessage("EBENEZER WRIGHT. 'He had strong views on the proper arrangement of gravestones and is now in no position to object to his own. His stone is, by his own published specifications, two inches too far to the left.'", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("Ebenezer Wright built this graveyard to exact specifications and is buried two inches off his own. Disturbing his grave further would be exactly the kind of thing that drives a man to haunt a place. You put the shovel away.", 5500);
        }
      },
      {
        id: 'monument-stone',
        label: 'Read monument',
        oval: { cx: 58.4, cy: 34.3, rx: 5.4, ry: 5.8 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("The STONE family monument. Taller than the others by some margin - exactly as the Stones would have wanted, and exactly as no one else wanted. An enduring symbol of a family that always had to be slightly more than everyone else.", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("The Stone monument is solid granite, three feet thick at the base. Your shovel taps it once and sends a message back up your arms that this conversation is over.", 4500);
        }
      },
      {
        id: 'monument-reid',
        label: 'Read monument',
        oval: { cx: 73.4, cy: 35.7, rx: 5.5, ry: 6.1 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("The REID family monument. An ambitious piece of stonework for a family that, by all accounts, had modest ambitions in life. In death, they went large. Margaret would have approved.", 4800);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("The Reid monument is decorative stonework over a sealed family vault. You would need more than a shovel. You would need a plan, equipment, and a much worse conscience than you currently have.", 5000);
        }
      },
      {
        id: 'monument-moore',
        label: 'Read monument',
        oval: { cx: 88.8, cy: 36.2, rx: 6.3, ry: 7.6 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("The MOORE family monument. Several generations, all accounted for, all buried in close proximity. One assumes they are continuing the arguments that defined them in life. The stonework is excellent. The company is presumably familiar.", 5500);
        },
        onUse: function(item) {
          if (item === 'shovel') showMessage("Several generations of Moores are in there, presumably still at it. You do not want to open that vault. You are quite certain of this. The certainty is immediate and total.", 4800);
        }
      },
      {
        id: 'herman-grave',
        label: "Herman Nelson's grave",
        oval: { cx: 76.2, cy: 57.7, rx: 4.5, ry: 7.6 },
        visible: function() { return !state.flags.graveDug; },
        onClick: function() {
          if (state.inventory.includes('shovel')) {
            showMessage("HERMAN NELSSON. 'You know whose grave this is. A shovel should be used on the right one.", 5500);
          } else {
            showMessage("HERMAN NELSSON. 'A shovel should be used on the right one.", 4500);
          }
        },
        onUse: function(item) {
          if (item === 'shovel') {
            if (!state.flags.messageRead) {
              showMessage("You raise the shovel, then pause. You are about to dig up a stranger's grave, without reason. That's not brave. Even by today's standards, this feels like a step too far. You put the shovel down.", 5500);
              return;
            }
            var shovelIdx = state.inventory.indexOf('shovel');
            if (shovelIdx !== -1) state.inventory.splice(shovelIdx, 1);
            state.flags.graveDug = true;
            refreshScene();
            renderInventory();
            showMessage("You dig. It takes some time. Eventually the remaints of Herman Nelson is made visibile. Did Herman Nelson leave something behind after all?", 5500);
          } else if (item === 'knife') {
            showMessage("You scratch at the earth with the knife. The grave is unimpressed. You will need something with considerably more surface area.", 3800);
          } else {
            showMessage("That won't shift much earth. A shovel would be the appropriate instrument here.", 3200);
          }
        }
      },
      {
        id: 'open-grave',
        label: 'Look into the grave',
        polygon: [
  [72.8, 70.1],
  [82, 68.2],
  [92.9, 77.7],
  [78.9, 78.1],
  [72.7, 70.1]
],
        visible: function() { return state.flags.graveDug; },
        onClick: function() {
          navigate(7);
        }
      },
      {
        id: 'church',
        label: 'Examine the church',
        oval: { cx: 11.7, cy: 23.3, rx: 7.2, ry: 14.9 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A small stone church, old enough that the mortar has opinions of its own. The bell tower leans very slightly, which the congregation has chosen to interpret as character. The door is locked. It has been locked for a long time.", 5500);
        }
      },
      {
        id: 'graveyard-tree',
        label: 'Examine the tree',
        oval: { cx: 47.7, cy: 33.1, rx: 3.2, ry: 7.5 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("A dead tree, leafless and pale, standing at the edge of the graveyard as if it belongs here more than anywhere else. It probably does.", 4000);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/scene6-dugup-grave.jpg',
        show: function() { return state.flags.graveDug; }
      }
    ],
    nav: [
      { dir: 'right', to: 9, cx: 93, cy: 50 },
      { dir: 'up',    to: 8, cx: 50, cy: 15 },
    ]
  },

  7: {
    bg: 'gfx/scenes/scene7-default.jpg',
    look: "An open grave. Dust rises gently from the disturbed earth. Dark, close, and formerly occupied. You wonder briefly about the ethics. Wondering is cheap.",
    hotspots: [
      {
        id: 'cross',
        label: 'Take the cross',
        polygon: [
  [46.1, 77.9],
  [50.6, 69.2],
  [48.1, 67.5],
  [46.9, 67.7],
  [46.2, 63],
  [49.3, 63],
  [49.4, 64.5],
  [52, 66.2],
  [53.6, 63.5],
  [53.3, 61.3],
  [56.9, 60.6],
  [56.9, 63.6],
  [57.2, 65.2],
  [55.7, 65.5],
  [54.2, 68.4],
  [56.8, 70.3],
  [58, 70.1],
  [59.1, 74.8],
  [55.4, 75.2],
  [55.4, 73.5],
  [53.1, 72.1],
  [48.9, 78.4],
  [46.2, 78.1]
],
        visible: function() { return !state.flags.crossTaken; },
        onClick: function() {
          state.flags.crossTaken = true;
          pickupItem('cross');
          showMessage("The cross is heavy, worn smooth at the arms where many hands have held it. Herman Nelson kept this with him into death. You take it. You have a feeling it needs to go somewhere it has not been for a long time.", 6500);
        }
      },
      {
        id: 'skull',
        label: 'Examine skull',
        polygon: [
  [64.6, 65],
  [68.1, 65],
  [70.6, 67.2],
  [72.4, 72.3],
  [72.3, 75],
  [70.6, 78.9],
  [60.8, 78.4],
  [60.2, 75.2],
  [61.6, 70.9],
  [64.5, 65.2]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("Herman Nelson, or what time has made of him. The skull looks upward with the fixed patience of something that has been waiting a very long time and has nowhere else to be.", 4800);
        }
      },
      {
        id: 'shovel-in-dirt',
        label: 'Examine shovel',
        polygon: [
  [13.4, 6.9],
  [15.1, 7.4],
  [19.1, 26.7],
  [19.2, 28.2],
  [19.4, 30.3],
  [19.5, 34.2],
  [21.9, 32.3],
  [24.8, 44.8],
  [22, 46.5],
  [20.2, 50.6],
  [16.5, 39.2],
  [18.2, 34.8],
  [17.7, 31.6],
  [16.9, 28.9],
  [12.5, 10.6],
  [13.1, 6.7]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("The shovel you used to get down here, left upright in the dirt. It did good work. There is nothing left to dig. You leave it where it stands.", 4200);
        }
      },
      {
        id: 'arm-bone',
        label: 'Examine arm bone',
        polygon: [
  [59.8, 60.8],
  [58.1, 57.2],
  [57.3, 59.1],
  [51.7, 68.6],
  [48.7, 71.8],
  [45.7, 76.4],
  [50.3, 78.6],
  [51.3, 75.7],
  [52.9, 72.8],
  [59.4, 60.9]
],
        visible: function() { return state.flags.crossTaken; },
        onClick: function() {
          showMessage("An arm bone, freed from the soil when you lifted the cross. Herman Nelson held that cross in these hands once. A long time ago, in very different circumstances.", 5000);
        }
      },
      {
        id: 'bones',
        label: 'Examine bones',
        polygon: [
  [48, 57.7],
  [46.2, 58.4],
  [43.5, 47],
  [42.7, 44.5],
  [43.5, 42.3],
  [44.1, 39.1],
  [45.9, 39.6],
  [46, 43.1],
  [44.9, 45.2],
  [48, 57.7]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("A bone, pale and dry. It has been here a long time. Herman Nelson was a tall man, or at least he was the kind of man who becomes long after enough years underground.", 4200);
        }
      },
      {
        id: 'nails',
        label: 'Examine nails',
        x: 40.9, y: 64.3, w: 2.3, h: 7.8,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Old iron coffin nails, scattered when the lid gave way. Square-cut, hand-forged, the kind they stopped making two centuries ago. Each one still sharp enough to make its point.", 4000);
        }
      },
	  {
        id: 'nails2',
        label: 'Examine nails',
        x: 36.5, y: 72.3, w: 3.5, h: 5.4,
        visible: function() { return true; },
        onClick: function() {
          showMessage("Old iron coffin nails, scattered when the lid gave way. Square-cut, hand-forged, the kind they stopped making two centuries ago. Each one still sharp enough to make its point.", 4000);
        }
      },
      {
        id: 'gravestone',
        label: 'Read gravestone',
        polygon: [
  [55.9, 13.5],
  [56.4, 8.9],
  [58.7, 6.4],
  [58.9, 1.1],
  [87, 0.9],
  [87.2, 7.7],
  [89.3, 8.9],
  [90, 14.3],
  [84.3, 24.2],
  [56, 13.3]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("HERMAN NELSON. No dates. No epitaph. Just the name, cut deep and straight, as if the stone itself had been told to keep it simple and understood completely.", 4500);
        }
      },
      {
        id: 'grave-wall',
        label: 'Examine name tag',
        polygon: [
  [84.7, 34.3],
  [96.9, 46.4],
  [99.7, 38.6],
  [99.6, 35.3],
  [89.6, 26],
  [84.9, 34.5]
],
        visible: function() { return true; },
        onClick: function() {
          showMessage("HERMAN NELSON. As if the name on the grave stone wasn't enough. This leaves no doubt about the identity of the man.", 4800);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/toggle-scene7-cross-taken.png',
        show: function() { return state.flags.crossTaken; }
      }
    ],
    nav: [
      { dir: 'left', to: 6, cx: 5, cy: 50 },
    ]
  },

  12: {
    bg: 'gfx/scenes/scene12-default.jpg',
    look: function() {
      if (state.flags.crossPlaced) return "The spring glows with ancient light. You did it. You actually did it. Spliff is going to be insufferable about this.";
      return "The mountain top. A magical spring shimmers in the centre, light swirling above the water in slow spirals. The air hums with something old and purposeful. Something important is about to happen. Probably you should stop looking and start doing.";
    },
    hotspots: [
      {
        id: 'spring',
        label: 'Examine the spring',
        oval: { cx: 58.3, cy: 59.7, rx: 11.6, ry: 7.1 },
        visible: function() { return !state.flags.crossPlaced; },
        onClick: function() {
          showMessage("A pool of still water, glowing faintly from within. The light has no clear source. The water is perfectly clear and perfectly cold. Something about it feels very old and very deliberate.", 5500);
        },
        onUse: function(item) {
          if (item === 'cross') {
            state.flags.crossPlaced = true;
            var idx = state.inventory.indexOf('cross');
            if (idx !== -1) { state.inventory[idx] = 'crossGlowing'; }
            renderInventory();
            refreshScene();
            setTimeout(triggerWin, 1200);
          } else {
            showMessage("The spring receives that with complete indifference. It has been waiting for something specific.", 3500);
          }
        }
      },
      {
        id: 'spring-done',
        label: 'Examine the spring',
        oval: { cx: 58.3, cy: 59.7, rx: 11.6, ry: 7.1 },
        visible: function() { return state.flags.crossPlaced; },
        onClick: function() {
          showMessage("The spring is still now, its task complete. The glow is gone. The water is just water again - cold, clear, and entirely ordinary. Whatever power it held has passed into the cross.", 5500);
        }
      },
      {
        id: 'mountain-top',
        label: 'Examine the summit',
        oval: { cx: 30.5, cy: 28.6, rx: 7, ry: 19.2 },
        visible: function() { return true; },
        onClick: function() {
          showMessage("The top of the world - or close enough. The wind here is fierce and constant. Below you the island stretches out in every direction. You can see the graveyard, the ruins, the house, the field. Everything looks smaller from up here. Everything looks connected.", 6500);
        }
      },
    ],
    toggles: [
      {
        src: 'gfx/scenes/scene12-win.jpg',
        show: function() { return state.flags.crossPlaced; }
      }
    ],
    nav: [
      { dir: 'down', to: 11, cx: 50, cy: 70 },
    ]
  },

};

// ── Game state ───────────────────────────────────────────────
const state = {
  scene: 1,
  inventory: [],
  selectedItem: null,
  flags: {
    handkerchiefTaken: false,
    honeyPoisoned:     false,
    beesGone:          false,
    pictureMoved:      false,
    torchTaken:        false,
    knifeTaken:        false,
    shovelTaken:       false,
    bearDead:          false,
    bearSkinTaken:     false,
    graveDug:          false,
    crossTaken:        false,
    crossPlaced:       false,
    messageRead:       false,
    needleThreadTaken: false,
  }
};

// ── Image cache (for natural-dimension lookups in toggle overlays) ──
const imgCache = {};

// ── DOM references ───────────────────────────────────────────
var dom = {};

// ── Dialog timer ─────────────────────────────────────────────
var dialogTimer = null;

// ── Last click position (screen coords) - used by flyItemToInventory ──
var lastClickPos = { x: 0, y: 0 };

// ── Boot ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  dom = {
    game:          document.getElementById('game'),
    sceneContainer:document.getElementById('scene-container'),
    sceneBg:       document.getElementById('scene-bg'),
    overlays:      document.getElementById('scene-overlays'),
    hotspots:      document.getElementById('scene-hotspots'),
    navArrows:     document.getElementById('scene-arrows'),
    dialogBox:     document.getElementById('dialog-box'),
    dialogText:    document.getElementById('dialog-text'),
    invSlots:      Array.from(document.querySelectorAll('.inv-slot')),
    lookBtn:       document.getElementById('look-btn'),
    debugOverlay:  document.getElementById('debug-overlay'),
    debugRect:     document.getElementById('debug-rect'),
    debugPanel:    document.getElementById('debug-panel'),
    debugHistory:  document.getElementById('debug-history'),
  };

  dom.lookBtn.addEventListener('click', function() {
    if (state.selectedItem) {
      var def = ITEMS[state.selectedItem];
      if (def && def.examine) showMessage(def.examine, 5000);
      return;
    }
    var scene = SCENES[state.scene];
    if (!scene) return;
    var text = typeof scene.look === 'function' ? scene.look() : scene.look;
    if (text) showMessage(text, 5000);
  });

  // Suppress browser context menu on long-press (mobile) across the whole game
  dom.game.addEventListener('contextmenu', function(e) { e.preventDefault(); });

  scaleGame();
  window.addEventListener('resize', scaleGame);

  // Preload scene backgrounds, toggle images, and all intro images
  var toPreload = [];
  Object.values(SCENES).forEach(function(sc) {
    toPreload.push(sc.bg);
    sc.toggles.forEach(function(t) { toPreload.push(t.src); });
  });
  INTRO_SLIDES.forEach(function(s) { toPreload.push(s.img); });
  toPreload.push(
    'gfx/scenes/ExtremePower-logo.png',
    'gfx/scenes/ColonyIslands.png',
    'gfx/scenes/scene-intro-george.png'
  );
  var loadingScreen = document.getElementById('loading-screen');
  var loadingBar    = document.getElementById('loading-bar');
  var loadingLabel  = document.getElementById('loading-label');
  var loadTotal = toPreload.length, loadDone = 0;

  function onOneLoaded() {
    loadDone++;
    var pct = Math.round(loadDone / loadTotal * 100);
    loadingBar.style.width  = pct + '%';
    loadingLabel.textContent = loadDone + ' / ' + loadTotal;
  }

  Promise.all(toPreload.map(function(src) {
    return loadImg(src).then(function(img) { onOneLoaded(); return img; });
  })).then(function() {
    // Loading done — prompt for tap (which also lets us request fullscreen)
    loadingLabel.textContent = 'Tap to start';
    loadingLabel.classList.add('ready');
    loadingScreen.style.cursor = 'pointer';

    function startGame() {
      loadingScreen.removeEventListener('click', startGame);

      // Request fullscreen — eliminates browser toolbar on mobile.
      // Must be called inside a user gesture (this click qualifies).
      var el = document.documentElement;
      var fsPromise = el.requestFullscreen      ? el.requestFullscreen() :
                      el.webkitRequestFullscreen ? el.webkitRequestFullscreen() :
                      null;
      Promise.resolve(fsPromise).catch(function() {}).then(function() {
        // Lock to landscape on Android after entering fullscreen
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(function() {});
        }
        loadingScreen.classList.add('fade-out');
        setTimeout(function() {
          if (loadingScreen.parentNode) loadingScreen.parentNode.removeChild(loadingScreen);
        }, 650);
        runIntro(function() {
          renderScene(state.scene);
          renderInventory();
          requestAnimationFrame(function() {
            dom.sceneContainer.style.opacity = '1';
            setTimeout(function() {
              document.getElementById('inventory-bar').style.opacity = '1';
            }, 500);
          });
        });
      });
    }

    loadingScreen.addEventListener('click', startGame);
  });

  // Capture click position before any hotspot handler fires
  dom.sceneContainer.addEventListener('click', function(e) {
    lastClickPos = { x: e.clientX, y: e.clientY };
  }, true);

  // Click dialog box to dismiss early
  dom.dialogBox.addEventListener('click', function() {
    clearTimeout(dialogTimer);
    dom.dialogBox.style.display = 'none';
  });

  initDebug();
});

// ── Scale game to fit viewport, never larger than 1:1 ────────
function scaleGame() {
  var scale = Math.min(
    1.0,                           // never upscale beyond natural size
    window.innerWidth  / GAME_W,
    window.innerHeight / GAME_H
  );
  dom.game.style.transform = 'scale(' + scale + ')';
}

// ── Cached image loader ───────────────────────────────────────
function loadImg(src) {
  if (imgCache[src]) return Promise.resolve(imgCache[src]);
  return new Promise(function(resolve) {
    var img = new Image();
    img.onload  = function() { imgCache[src] = img; resolve(img); };
    img.onerror = function() { imgCache[src] = img; resolve(img); };
    img.src = src;
  });
}

// ── Render a complete scene ───────────────────────────────────
function renderScene(id) {
  state.scene = id;
  var sc = SCENES[id];
  if (!sc) { showMessage('That area is not yet available.'); return; }
  dom.sceneBg.src = sc.bg;
  renderOverlays(sc);
  renderHotspots(sc);
  renderNavArrows(sc);
  renderSceneEffects(id);
}

function refreshScene() { renderScene(state.scene); }

function renderSceneEffects(id) {
  var existing = dom.sceneContainer.querySelector('.scene-effects');
  if (existing) existing.remove();
  var wrap = document.createElement('div');
  wrap.className = 'scene-effects';
  wrap.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:15;';
  dom.sceneContainer.appendChild(wrap);
  if (id === 1)  { addFireEffect(wrap); addFlowerGlows1(wrap); addFlies(wrap, 74, 62); }
  if (id === 2)  { addTorchEffect(wrap); addFlowerGlows2(wrap); }
  if (id === 3)  addEffectsScene3(wrap);
  if (id === 4)  addEffectsScene4(wrap);
  if (id === 5)  addEffectsScene5(wrap);
  if (id === 6)  addEffectsScene6(wrap);
  if (id === 7)  addEffectsScene7(wrap);
  if (id === 8)  addEffectsScene8(wrap);
  if (id === 9)  addEffectsScene9(wrap);
  if (id === 10) addEffectsScene10(wrap);
  if (id === 11) addEffectsScene11(wrap);
  if (id === 12) addEffectsScene12(wrap);
}

// ── Generic effect helpers ────────────────────────────────────

function addFireEffectAt(wrap, cx, cy, count) {
  var outer = document.createElement('div');
  outer.className = 'fire-outer';
  outer.style.left = cx + '%'; outer.style.top = cy + '%';
  wrap.appendChild(outer);
  var core = document.createElement('div');
  core.className = 'fire-core';
  core.style.left = cx + '%'; core.style.top = cy + '%';
  wrap.appendChild(core);
  for (var i = 0; i < (count || 5); i++) {
    var ember = document.createElement('div');
    ember.className = 'fire-ember';
    ember.style.left              = (cx + (Math.random() - 0.5) * 1.8) + '%';
    ember.style.top               = cy + '%';
    ember.style.animationDelay    = (Math.random() * 3) + 's';
    ember.style.animationDuration = (1.2 + Math.random() * 1.5) + 's';
    wrap.appendChild(ember);
  }
}

function addWindowGlow(wrap, cx, cy) {
  var el = document.createElement('div');
  el.className = 'window-glow';
  el.style.left = cx + '%'; el.style.top = cy + '%';
  wrap.appendChild(el);
}

function addDustMotes(wrap, cx, cy, count) {
  for (var i = 0; i < count; i++) {
    var el = document.createElement('div');
    el.className = 'dust-mote';
    el.style.left              = (cx + (Math.random() - 0.5) * 18) + '%';
    el.style.top               = (cy + (Math.random() - 0.5) * 15) + '%';
    el.style.animationDelay    = (Math.random() * 9) + 's';
    el.style.animationDuration = (6 + Math.random() * 7) + 's';
    wrap.appendChild(el);
  }
}

function addBees(wrap, cx, cy) {
  for (var i = 0; i < 7; i++) {
    var orbit = document.createElement('div');
    orbit.style.cssText = 'position:absolute;width:0;height:0;';
    orbit.style.left = cx + '%'; orbit.style.top = cy + '%';
    orbit.style.animationName           = 'beeOrbit';
    orbit.style.animationDuration       = (1.1 + Math.random() * 1.6) + 's';
    orbit.style.animationTimingFunction = 'linear';
    orbit.style.animationIterationCount = 'infinite';
    orbit.style.animationDelay          = (-Math.random() * 3) + 's';
    var bee = document.createElement('div');
    bee.className = 'bee-dot';
    var rx = 16 + Math.random() * 28;
    var ry = 7  + Math.random() * 14;
    bee.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    orbit.appendChild(bee);
    wrap.appendChild(orbit);
  }
}

function addFireflies(wrap, positions) {
  positions.forEach(function(pos) {
    var el = document.createElement('div');
    el.className = 'firefly';
    el.style.left = pos[0] + '%';
    el.style.top  = pos[1] + '%';
    var dur = 4 + Math.random() * 3.5;
    el.style.animationDuration = dur + 's';
    el.style.animationDelay    = (-Math.random() * dur) + 's';  // start mid-cycle, never idle
    wrap.appendChild(el);
  });
}

function addSnow(wrap, count) {
  for (var i = 0; i < (count || 14); i++) {
    var el = document.createElement('div');
    el.className = 'snowflake';
    el.style.left              = (Math.random() * 105) + '%';
    el.style.top               = (Math.random() * 90) + '%';
    el.style.animationDelay    = (Math.random() * 9) + 's';
    el.style.animationDuration = (5 + Math.random() * 7) + 's';
    wrap.appendChild(el);
  }
}

function addSpringSparkles(wrap, cx, cy, count) {
  for (var i = 0; i < (count || 8); i++) {
    var el = document.createElement('div');
    el.className = 'spring-sparkle';
    el.style.left              = (cx + (Math.random() - 0.5) * 22) + '%';
    el.style.top               = (cy + (Math.random() - 0.5) * 10) + '%';
    el.style.animationDelay    = (Math.random() * 4.5) + 's';
    el.style.animationDuration = (1.5 + Math.random() * 2) + 's';
    wrap.appendChild(el);
  }
}

function addBreathMist(wrap, cx, cy, count) {
  for (var i = 0; i < (count || 3); i++) {
    var el = document.createElement('div');
    el.className = 'breath-mist';
    el.style.left              = (cx + (Math.random() - 0.5) * 2) + '%';
    el.style.top               = cy + '%';
    el.style.animationDelay    = (i * 1.8 + Math.random()) + 's';
    el.style.animationDuration = (2.2 + Math.random() * 0.8) + 's';
    wrap.appendChild(el);
  }
}

function addFlies(wrap, cx, cy) {
  var originX = cx / 100 * GAME_W;
  var originY = cy / 100 * GAME_H;
  var styleEl = document.createElement('style');
  var css = '';
  for (var i = 0; i < 5; i++) {
    // 6 random waypoints within a ~50×28px area; last loops back to first
    var pts = [];
    for (var p = 0; p < 6; p++) {
      pts.push([(Math.random() - 0.5) * 50, (Math.random() - 0.5) * 28]);
    }
    pts.push(pts[0]);
    var name = 'flyPath' + i + '_' + (Date.now() + i);
    css += '@keyframes ' + name + ' {';
    for (var k = 0; k < pts.length; k++) {
      css += (k / (pts.length - 1) * 100).toFixed(0) + '% { transform: translate(' + pts[k][0].toFixed(1) + 'px,' + pts[k][1].toFixed(1) + 'px); }';
    }
    css += '}';
    var fly = document.createElement('div');
    fly.className = 'fly-dot';
    fly.style.position = 'absolute';
    fly.style.left = originX + 'px';
    fly.style.top  = originY + 'px';
    var dur = 2.0 + Math.random() * 2.5;
    fly.style.animationName           = name;
    fly.style.animationDuration       = dur + 's';
    fly.style.animationTimingFunction = 'ease-in-out';
    fly.style.animationIterationCount = 'infinite';
    fly.style.animationDelay          = (-Math.random() * dur) + 's';
    wrap.appendChild(fly);
  }
  styleEl.textContent = css;
  document.head.appendChild(styleEl);
}

function addChimneySmoke(wrap, cx, cy) {
  for (var i = 0; i < 6; i++) {
    var el = document.createElement('div');
    el.className = 'chimney-smoke';
    el.style.left              = (cx + (Math.random() - 0.5) * 1.5) + '%';
    el.style.top               = cy + '%';
    var size = 15 + Math.random() * 13;
    el.style.width             = size + 'px';
    el.style.height            = size + 'px';
    var dur = 4 + Math.random() * 4;
    el.style.animationDuration = dur + 's';
    el.style.animationDelay    = (-Math.random() * dur) + 's';
    wrap.appendChild(el);
  }
}

function addRoomFlicker(wrap) {
  var el = document.createElement('div');
  el.className = 'room-flicker';
  wrap.appendChild(el);
}

function addFog(wrap) {
  var blobs = [
    { x: -5,  y: 72, w: 240, h: 55 },
    { x: 25,  y: 78, w: 190, h: 45 },
    { x: 55,  y: 68, w: 270, h: 60 },
    { x: -8,  y: 82, w: 160, h: 42 },
    { x: 48,  y: 75, w: 210, h: 50 },
  ];
  blobs.forEach(function(b, i) {
    var el = document.createElement('div');
    el.className = 'fog-blob';
    el.style.left              = b.x + '%';
    el.style.top               = b.y + '%';
    el.style.width             = b.w + 'px';
    el.style.height            = b.h + 'px';
    el.style.animationDelay    = (i * 2.1) + 's';
    el.style.animationDuration = (8 + i * 2.5) + 's';
    if (i % 2 === 1) el.style.animationDirection = 'alternate-reverse';
    wrap.appendChild(el);
  });
}

// ── Per-scene effect functions ────────────────────────────────

function addEffectsScene3(wrap) {
  // Climbing flowers along the left wall - motes at several heights
  addFlowerMotes(wrap, 33.5, 33, 255, 140, 200, 2);  // upper, pink
  addFlowerMotes(wrap, 33.5, 46, 100, 160, 255, 2);  // mid, blue
  addFlowerMotes(wrap, 33.5, 58, 255, 200, 80,  2);  // lower, yellow
  // Garden flowers
  addFlowerGlow(wrap, 58.55, 55.85, 190, 90, 255, 32, 0);
  addFlowerMotes(wrap, 58.55, 55.85, 200, 100, 255, 3);
  // Warm window glow - interior light visible from outside
  addWindowGlow(wrap, 20.35, 27.35);
  addWindowGlow(wrap, 45.25, 27.2);
  // Chimney smoke rising from the roofline
  addChimneySmoke(wrap, 35, 12);
}

function addEffectsScene4(wrap) {
  // Fireplace fire
  addFireEffectAt(wrap, 93, 67, 5);
  // Warm firelight flicker across the room from the fireplace side
  addRoomFlicker(wrap);
}

function addEffectsScene5(wrap) {
  // Old parchment - slowly drifting dust
  addDustMotes(wrap, 50, 47, 6);
  // Lantern warm glow at right edge
  addWindowGlow(wrap, 97.75, 49.5);
}

function addEffectsScene6(wrap) {
  // Fireflies scattered across the graveyard
  addFireflies(wrap, [
    [18, 56], [32, 44], [48, 62], [63, 48], [78, 54], [88, 42], [55, 35]
  ]);
  // Ground fog drifting at the base of the gravestones
  addFog(wrap);
}

function addEffectsScene7(wrap) {
  // Disturbed earth - fine dust rising from the pit
  addDustMotes(wrap, 50, 72, 7);
  addDustMotes(wrap, 35, 78, 4);
}

function addEffectsScene8(wrap) {
  // Bees orbit the hive - disappear when smoked out
  if (!state.flags.beesGone) {
    addBees(wrap, 36.95, 42);
  }
  // Pollen drifting from the tree canopy
  addFlowerMotes(wrap, 50, 22, 255, 235, 100, 3);
}

function addEffectsScene9(wrap) {
  // Purple crystals on the ground
  addFlowerGlow(wrap, 41.95, 62.3, 180, 80, 255, 45, 0);
  addFlowerMotes(wrap, 41.95, 62.3, 190, 90, 255, 4);
  // Blue crystal formation on the arch
  addFlowerGlow(wrap, 38.85, 17.4, 80, 190, 255, 28, 0.5);
  addFlowerMotes(wrap, 38.85, 17.4, 100, 200, 255, 3);
  // Ancient dust in the air
  addDustMotes(wrap, 50, 45, 6);
}

function addEffectsScene10(wrap) {
  // Drifting field pollen
  addDustMotes(wrap, 50, 55, 5);
  addFlowerMotes(wrap, 40, 60, 255, 235, 100, 3);
}

function addEffectsScene11(wrap) {
  // Falling snow / wind-blown ice crystals
  addSnow(wrap, 16);
}

function addSpringAura(wrap, cx, cy) {
  var layers = [
    { w: 200, h: 100, r: 100, g: 255, b: 200, delay: 0,   dur: 2.8 },
    { w: 110, h:  55, r: 160, g: 255, b: 240, delay: 1.2, dur: 2.1 },
    { w:  60, h:  30, r: 220, g: 255, b: 180, delay: 0.5, dur: 1.6 },
  ];
  layers.forEach(function(l) {
    var el = document.createElement('div');
    el.className = 'spring-aura';
    el.style.left             = cx + '%';
    el.style.top              = cy + '%';
    el.style.width            = l.w + 'px';
    el.style.height           = l.h + 'px';
    el.style.background       = 'radial-gradient(ellipse, rgba(' + l.r + ',' + l.g + ',' + l.b + ',0.3) 0%, transparent 70%)';
    el.style.animationDelay    = l.delay + 's';
    el.style.animationDuration = l.dur + 's';
    wrap.appendChild(el);
  });
}

function addSwirl(wrap, cx, cy) {
  var palette = [
    [100, 255, 220],  // teal
    [255, 230, 100],  // gold
    [200, 150, 255],  // violet
    [150, 220, 255],  // ice blue
    [255, 200, 120],  // amber
    [180, 255, 180],  // pale green
  ];

  // Outer ring - slow, wide, alternating CW/CCW
  for (var i = 0; i < 9; i++) {
    var c = palette[i % palette.length];
    var dur = 8 + Math.random() * 7;
    var orbit = document.createElement('div');
    orbit.style.cssText = 'position:absolute;width:0;height:0;';
    orbit.style.left = cx + '%';
    orbit.style.top  = cy + '%';
    orbit.style.animationName           = i % 2 === 0 ? 'swirlOrbitCW' : 'swirlOrbitCCW';
    orbit.style.animationDuration       = dur + 's';
    orbit.style.animationTimingFunction = 'linear';
    orbit.style.animationIterationCount = 'infinite';
    orbit.style.animationDelay          = (-Math.random() * dur) + 's';
    var dot = document.createElement('div');
    dot.className = 'swirl-particle';
    var r = 38 + Math.random() * 22;
    var sz = 2 + Math.random() * 2;
    dot.style.width      = sz + 'px';
    dot.style.height     = sz + 'px';
    dot.style.background = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.9)';
    dot.style.transform  = 'translateX(' + r + 'px)';
    orbit.appendChild(dot);
    wrap.appendChild(orbit);
  }

  // Inner ring - faster, tighter
  for (var j = 0; j < 6; j++) {
    var c2 = palette[(j + 1) % palette.length];
    var dur2 = 3 + Math.random() * 3;
    var orbit2 = document.createElement('div');
    orbit2.style.cssText = 'position:absolute;width:0;height:0;';
    orbit2.style.left = cx + '%';
    orbit2.style.top  = cy + '%';
    orbit2.style.animationName           = j % 2 === 0 ? 'swirlOrbitCCW' : 'swirlOrbitCW';
    orbit2.style.animationDuration       = dur2 + 's';
    orbit2.style.animationTimingFunction = 'linear';
    orbit2.style.animationIterationCount = 'infinite';
    orbit2.style.animationDelay          = (-Math.random() * dur2) + 's';
    var dot2 = document.createElement('div');
    dot2.className = 'swirl-particle';
    var r2 = 16 + Math.random() * 14;
    var sz2 = 2 + Math.random() * 1.5;
    dot2.style.width      = sz2 + 'px';
    dot2.style.height     = sz2 + 'px';
    dot2.style.background = 'rgba(' + c2[0] + ',' + c2[1] + ',' + c2[2] + ',0.9)';
    dot2.style.transform  = 'translateX(' + r2 + 'px)';
    orbit2.appendChild(dot2);
    wrap.appendChild(orbit2);
  }
}

function addEffectsScene12(wrap) {
  var cx = 58.35, cy = 60.45;
  addSpringAura(wrap, cx, cy);
  addSwirl(wrap, cx, cy);
  addSpringSparkles(wrap, cx, cy - 3, 18);
}

function addFlowerGlow(wrap, cx, cy, r, g, b, size, delay) {
  var el = document.createElement('div');
  el.className = 'flower-glow';
  el.style.left              = cx + '%';
  el.style.top               = cy + '%';
  el.style.width             = size + 'px';
  el.style.height            = size + 'px';
  el.style.background        = 'radial-gradient(ellipse, rgba(' + r + ',' + g + ',' + b + ',0.38) 0%, transparent 70%)';
  el.style.animationDelay    = delay + 's';
  el.style.animationDuration = (2.2 + Math.random() * 1.2) + 's';
  wrap.appendChild(el);
}

function addFlowerMotes(wrap, cx, cy, r, g, b, count) {
  for (var i = 0; i < count; i++) {
    var el = document.createElement('div');
    el.className = 'flower-mote';
    el.style.left              = (cx + (Math.random() - 0.5) * 3) + '%';
    el.style.top               = (cy + (Math.random() - 0.5) * 2) + '%';
    el.style.background        = 'rgba(' + r + ',' + g + ',' + b + ',0.9)';
    el.style.animationDelay    = (Math.random() * 4) + 's';
    el.style.animationDuration = (2.8 + Math.random() * 2) + 's';
    wrap.appendChild(el);
  }
}

function addFlowerGlows1(wrap) {
  var wx = 38.2 + 4.4 / 2, wy = 28.7 + 8.8 / 2;  // wildflowers centre
  addFlowerGlow(wrap, wx, wy, 255, 100, 200, 42, 0);
  addFlowerMotes(wrap, wx, wy, 255, 120, 210, 4);

  var bx = 38.8, by = 18;  // cave-flowers centre (avg of polygon points)
  addFlowerGlow(wrap, bx, by, 100, 170, 255, 36, 0.8);
  addFlowerMotes(wrap, bx, by, 120, 180, 255, 3);
}

function addFlowerGlows2(wrap) {
  var px = 8.8 + 6.3 / 2, py = 35.3 + 9.7 / 2;  // purple-plants centre
  addFlowerGlow(wrap, px, py, 180, 80, 255, 50, 0);
  addFlowerMotes(wrap, px, py, 190, 90, 255, 4);

  var cx = 9.5 + 4.4 / 2, cy = 11.8 + 13.7 / 2;  // blue-crystals centre
  addFlowerGlow(wrap, cx, cy, 80, 190, 255, 40, 1.1);
  addFlowerMotes(wrap, cx, cy, 100, 200, 255, 3);
}

function addFireEffect(wrap) {
  var cx = 83.2 + 7.7 / 2;        // campfire hotspot centre x%
  var cy = 56.2 + 18.6 * 0.62;    // moved down onto the fire bed

  var outer = document.createElement('div');
  outer.className = 'fire-outer';
  outer.style.left = cx + '%';
  outer.style.top  = cy + '%';
  wrap.appendChild(outer);

  var core = document.createElement('div');
  core.className = 'fire-core';
  core.style.left = cx + '%';
  core.style.top  = cy + '%';
  wrap.appendChild(core);

  for (var i = 0; i < 7; i++) {
    var ember = document.createElement('div');
    ember.className = 'fire-ember';
    ember.style.left              = (cx + (Math.random() - 0.5) * 2.5) + '%';
    ember.style.top               = cy + '%';
    ember.style.animationDelay    = (Math.random() * 3) + 's';
    ember.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
    wrap.appendChild(ember);
  }
}

function addTorchEffect(wrap) {
  var cx = 26.9 + 4.3 / 2 + 2;  // torch-wall hotspot centre x%, nudged right
  var cy = 15.3 + 19.3 * 0.3;   // 30% down - flame sits in upper third of torch

  var outer = document.createElement('div');
  outer.className = 'torch-outer';
  outer.style.left = cx + '%';
  outer.style.top  = cy + '%';
  wrap.appendChild(outer);

  var core = document.createElement('div');
  core.className = 'torch-core';
  core.style.left = cx + '%';
  core.style.top  = cy + '%';
  wrap.appendChild(core);

  for (var i = 0; i < 5; i++) {
    var ember = document.createElement('div');
    ember.className = 'torch-ember';
    ember.style.left              = (cx + (Math.random() - 0.5) * 1.5) + '%';
    ember.style.top               = cy + '%';
    ember.style.animationDelay    = (Math.random() * 2.5) + 's';
    ember.style.animationDuration = (1.2 + Math.random() * 1.2) + 's';
    wrap.appendChild(ember);
  }
}

// ── Toggle overlays ───────────────────────────────────────────
function renderOverlays(sc) {
  dom.overlays.innerHTML = '';
  sc.toggles.forEach(function(t) {
    if (!t.show()) return;
    var img = document.createElement('img');
    img.src = t.src;
    img.className = 'scene-overlay';
    img.style.left   = '0';
    img.style.top    = '0';
    img.style.width  = '100%';
    img.style.height = '100%';
    dom.overlays.appendChild(img);
  });
}

// ── Hotspots ──────────────────────────────────────────────────
function renderHotspots(sc) {
  dom.hotspots.innerHTML = '';
  sc.hotspots.forEach(function(hs) {
    if (!hs.visible()) return;
    var div = document.createElement('div');
    div.className = 'hotspot';
    div.title = hs.label;
    if (hs.polygon || hs.oval) {
      div.style.inset  = '0';
      div.style.width  = '100%';
      div.style.height = '100%';

      if (hs.polygon) {
        var pts = hs.polygon.map(function(p) { return p[0] + '% ' + p[1] + '%'; }).join(', ');
        div.style.clipPath = 'polygon(' + pts + ')';
      } else {
        var o = hs.oval;
        div.style.clipPath = 'ellipse(' + o.rx + '% ' + o.ry + '% at ' + o.cx + '% ' + o.cy + '%)';
      }

      // Sibling SVG for hover outline (outline CSS doesn't follow clip-path)
      var outlineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      outlineSvg.setAttribute('viewBox', '0 0 100 100');
      outlineSvg.setAttribute('preserveAspectRatio', 'none');
      outlineSvg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity 0.15s;';
      var shape;
      if (hs.polygon) {
        shape = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        shape.setAttribute('points', hs.polygon.map(function(p) { return p[0] + ',' + p[1]; }).join(' '));
      } else {
        shape = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        shape.setAttribute('cx', hs.oval.cx);
        shape.setAttribute('cy', hs.oval.cy);
        shape.setAttribute('rx', hs.oval.rx);
        shape.setAttribute('ry', hs.oval.ry);
      }
      shape.setAttribute('fill', 'rgba(255,220,80,0.12)');
      shape.setAttribute('stroke', 'rgba(255,220,80,0.7)');
      shape.setAttribute('stroke-width', '2');
      shape.setAttribute('vector-effect', 'non-scaling-stroke');
      outlineSvg.appendChild(shape);
      dom.hotspots.appendChild(outlineSvg);

      div.addEventListener('mouseenter', function() { outlineSvg.style.opacity = '1'; });
      div.addEventListener('mouseleave', function() { outlineSvg.style.opacity = '0'; });
    } else {
      div.style.left   = hs.x + '%';
      div.style.top    = hs.y + '%';
      div.style.width  = hs.w + '%';
      div.style.height = hs.h + '%';
    }
    div.addEventListener('click', function() {
      if (state.selectedItem) {
        if (hs.onUse) { hs.onUse(state.selectedItem); }
        state.selectedItem = null;
        renderInventory();
        return;
      }
      hs.onClick();
    });
    dom.hotspots.appendChild(div);
  });
}

// ── Navigation arrows ─────────────────────────────────────────
function renderNavArrows(sc) {
  dom.navArrows.innerHTML = '';
  sc.nav.forEach(function(nav) {
    if (nav.visible && !nav.visible()) return;
    var src = ARROW_IMGS[nav.dir];
    if (!src) return;
    var img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.className = 'nav-arrow';
    var dirLabels = { up: 'Go north', down: 'Go south', left: 'Go west', right: 'Go east', enter: 'Go inside' };
    img.title = dirLabels[nav.dir] || '';
    img.style.height    = ARROW_H + 'px';
    img.style.width     = 'auto';
    img.style.position  = 'absolute';
    img.style.left      = nav.cx + '%';
    img.style.top       = nav.cy + '%';
    img.style.transform = 'translate(-50%, -50%)';
    img.addEventListener('click', function() { nav.onClick ? nav.onClick() : navigate(nav.to); });
    dom.navArrows.appendChild(img);
  });
}

// ── Inventory ─────────────────────────────────────────────────
function renderInventory() {
  dom.invSlots.forEach(function(slot, i) {
    slot.innerHTML = '';
    if (i >= state.inventory.length) return;
    var itemKey = state.inventory[i];
    var def = ITEMS[itemKey];
    if (!def) return;
    var img = document.createElement('img');
    img.src       = def.img;
    img.alt       = def.name;
    img.title     = def.name;
    img.className = 'inv-item' + (state.selectedItem === itemKey ? ' selected' : '');
    img.style.height = (def.height || ITEM_H) + 'px';
    img.style.width  = 'auto';
    img.addEventListener('click', function() {
      if (state.selectedItem && state.selectedItem !== itemKey) {
        attemptCombine(state.selectedItem, itemKey);
      } else {
        state.selectedItem = (state.selectedItem === itemKey) ? null : itemKey;
        renderInventory();
      }
    });
    img.addEventListener('contextmenu', function(e) {
      e.preventDefault();
      showMessage(def.examine, 5000);
    });
    slot.appendChild(img);
  });
}

// ── Intro story slides ────────────────────────────────────────

var INTRO_SLIDES = [
  { img: 'gfx/scenes/scene-intro-wizard1.jpg', hold: 8500,
    text: "The islands had been peaceful for centuries.\n\nThen the colonizers arrived - with their ships, their flags, and their extremely confident opinions about whose land this was.\n\nDeep in his mountain hut, the wizard Spliff had been chanting for three days straight. The spirits were beginning to find him a bit much." },
  { img: 'gfx/scenes/scene-intro-wizard2.jpg', hold: 6500,
    text: "The ritual required three things: complete focus, a specific potion, and hands that weren't shaking from seventy-two hours without sleep.\n\nSpliff only had the potion." },
  { img: 'gfx/scenes/scene-intro-wizard3.jpg', hold: 7000,
    text: "The potion and the fire had a disagreement.\n\nSpliff had a disagreement with the doorframe. Then with the outside.\n\nThe potion won all three arguments simultaneously." },
  { img: 'gfx/scenes/scene-intro-wizard4.jpg', hold: 8000,
    text: "Undeterred - because Spliff was the sort of man who remained undeterred even when recently launched from his own home - he continued the ritual outside.\n\n\"SPIRITS, GIVE ME MY POWERS!\" he announced to the mountain.\n\nThis time, the spirits answered." },
  { img: 'gfx/scenes/scene-intro-wizard5.jpg', hold: 11000,
    text: "In the vision: a great cross, blazing with ancient light. The colonizers, scattered like startled geese.\n\nThe islands could be saved - but only by a hero who would raise an old enchanted cross to the sky, and end this.\n\n\"That hero,\" whispered the spirits, \"is named George.\"\n\nSpliff stared. \"...George?\" \"George.\" He looked at the island. \"Fine. Let's go find this \"George\" then.\"" }
];

function runStorySlides(container, onComplete) {
  var frame  = document.createElement('div');
  frame.id   = 'story-frame';
  container.appendChild(frame);

  var imgEl  = document.createElement('img');
  imgEl.id   = 'story-img';
  frame.appendChild(imgEl);

  var textEl = document.createElement('div');
  textEl.id  = 'story-text';
  frame.appendChild(textEl);

  var hintEl = document.createElement('div');
  hintEl.id  = 'story-hint';
  hintEl.textContent = 'click anywhere to continue';
  frame.appendChild(hintEl);

  var skipEl = document.createElement('div');
  skipEl.id  = 'story-skip';
  skipEl.textContent = 'Skip intro';
  frame.appendChild(skipEl);

  var idx = 0, advancing = false;

  function cleanup() {
    frame.removeEventListener('click', advance);
    if (frame.parentNode) frame.parentNode.removeChild(frame);
  }

  function skipAll(e) {
    if (e) e.stopPropagation();
    cleanup();
    onComplete();
  }

  skipEl.addEventListener('click', skipAll);

  function advance() {
    if (advancing) return;
    advancing = true;
    imgEl.style.opacity  = '0';
    textEl.style.opacity = '0';
    setTimeout(function() { advancing = false; idx++; showSlide(); }, 850);
  }

  frame.addEventListener('click', advance);

  function showSlide() {
    if (idx >= INTRO_SLIDES.length) {
      frame.removeEventListener('click', advance);
      showFinal();
      return;
    }
    var slide = INTRO_SLIDES[idx];
    imgEl.style.opacity  = '0';
    textEl.style.opacity = '0';
    textEl.textContent   = slide.text;

    function fadeIn() {
      setTimeout(function() { imgEl.style.opacity  = '1'; }, 50);
      setTimeout(function() { textEl.style.opacity = '1'; }, 1100);
    }
    imgEl.onload = function() { imgEl.onload = null; fadeIn(); };
    imgEl.src = slide.img;
    if (imgEl.complete) { imgEl.onload = null; fadeIn(); }
  }

  function showFinal() {
    if (hintEl.parentNode) hintEl.parentNode.removeChild(hintEl);
    if (skipEl.parentNode) skipEl.parentNode.removeChild(skipEl);
    textEl.style.opacity = '0';
    imgEl.style.opacity  = '0';
    setTimeout(function() {
      imgEl.style.opacity = '0';

      function showGeorge() {
        imgEl.style.opacity = '1';
        var finalEl = document.createElement('div');
        finalEl.id = 'story-final';
        finalEl.innerHTML =
          '<em>George.</em>\n\n' +
          "That's you.\n\n" +
          "You probably had plans today.\n" +
          "You're going to save The Colony Islands instead.\n\n" +
          'Good luck.';
        frame.appendChild(finalEl);
        setTimeout(function() { finalEl.style.opacity = '1'; }, 200);

        var finalHint = document.createElement('div');
        finalHint.id = 'story-hint';
        finalHint.textContent = 'click anywhere to start';
        frame.appendChild(finalHint);

        frame.addEventListener('click', function startGame() {
          frame.removeEventListener('click', startGame);
          frame.style.opacity = '0';
          setTimeout(onComplete, 900);
        });
      }

      imgEl.onload = function() { imgEl.onload = null; showGeorge(); };
      imgEl.src = 'gfx/scenes/scene-intro-george.png';
      if (imgEl.complete) { imgEl.onload = null; showGeorge(); }
    }, 900);
  }

  showSlide();
}

// ── Intro sequence ────────────────────────────────────────────

function runIntro(onComplete) {
  var screen = document.createElement('div');
  screen.id = 'intro-screen';

  var logo = document.createElement('img');
  logo.id = 'intro-logo';
  logo.src = 'gfx/scenes/ExtremePower-logo.png';
  screen.appendChild(logo);

  var title = document.createElement('img');
  title.id = 'intro-title';
  title.src = 'gfx/scenes/ColonyIslands.png';
  screen.appendChild(title);

  dom.game.appendChild(screen);

  // Fade in logo
  setTimeout(function() { logo.classList.add('visible'); }, 100);

  // Fire EP flash
  setTimeout(function() { addEPFlash(logo, screen); }, 1700);

  // Fade out logo
  setTimeout(function() { logo.classList.remove('visible'); }, 4200);

  // Fade in Colony Islands title
  setTimeout(function() { title.classList.add('visible'); }, 5000);

  // Fade out title, then run story slides
  setTimeout(function() {
    title.classList.remove('visible');
    setTimeout(function() {
      runStorySlides(screen, function() {
        screen.style.opacity = '0';
        setTimeout(function() {
          if (screen.parentNode) screen.parentNode.removeChild(screen);
          onComplete();
        }, 850);
      });
    }, 1200);
  }, 9200);
}

function addEPFlash(logoEl, container) {
  // Convert logo centre from screen coords to unscaled game coords
  var r        = logoEl.getBoundingClientRect();
  var gameRect = dom.game.getBoundingClientRect();
  var scale    = gameRect.width / GAME_W;
  var cx = (r.left + r.width  * 0.50 - gameRect.left) / scale;
  var cy = (r.top  + r.height * 0.41 - gameRect.top)  / scale;

  // Game-area flicker
  var flicker = document.createElement('div');
  flicker.id = 'intro-flicker';
  container.appendChild(flicker);
  setTimeout(function() { if (flicker.parentNode) flicker.parentNode.removeChild(flicker); }, 300);

  // Radial glow
  var glow = document.createElement('div');
  glow.className = 'ep-glow';
  glow.style.left   = cx + 'px';
  glow.style.top    = cy + 'px';
  glow.style.width  = '130px';
  glow.style.height = '130px';
  container.appendChild(glow);

  // Shockwave ring
  var ring = document.createElement('div');
  ring.className = 'ep-ring';
  ring.style.left   = cx + 'px';
  ring.style.top    = cy + 'px';
  ring.style.width  = '100px';
  ring.style.height = '100px';
  container.appendChild(ring);

  // 8 sparks at 45° intervals
  for (var i = 0; i < 8; i++) {
    var angle = i * 45;
    var spark = document.createElement('div');
    spark.className = 'ep-spark';
    spark.style.left           = cx + 'px';
    spark.style.top            = cy + 'px';
    spark.style.transform      = 'translate(-50%, -50%) rotate(' + angle + 'deg)';
    spark.style.animationDelay = (i * 30) + 'ms';
    container.appendChild(spark);
  }

  // Cleanup
  setTimeout(function() {
    [glow, ring].forEach(function(el) { if (el.parentNode) el.parentNode.removeChild(el); });
    container.querySelectorAll('.ep-spark').forEach(function(el) { if (el.parentNode) el.parentNode.removeChild(el); });
  }, 2000);
}

// ── Actions ───────────────────────────────────────────────────

function navigate(toId) {
  if (!SCENES[toId]) { showMessage('You cannot go there yet.'); return; }
  renderScene(toId);
}

// ── Win sequence ──────────────────────────────────────────────
function triggerWin() {
  // Cross centre derived from bounding box x:40.9 y:6.7 w:25.6 h:64.1
  var cx   = (40.9 + 25.6 / 2) + '%';   // 53.7%
  var cy   = '27%';                       // visual centre of the cross arms
  var size = '220px';

  // Clear hotspots and nav arrows, then block inventory/dialog clicks
  // with a transparent full-scene div until the dark overlay takes over.
  dom.hotspots.innerHTML  = '';
  dom.navArrows.innerHTML = '';
  var blocker = document.createElement('div');
  blocker.style.cssText = 'position:absolute;inset:0;z-index:25;pointer-events:all;';
  dom.sceneContainer.appendChild(blocker);

  // Glow bloom over the cross
  var glow = document.createElement('div');
  glow.id = 'win-glow';
  glow.style.left   = cx;
  glow.style.top    = cy;
  glow.style.width  = size;
  glow.style.height = size;
  dom.sceneContainer.appendChild(glow);

  // Rotating swirl ring (slightly larger)
  var swirl = document.createElement('div');
  swirl.id = 'win-swirl';
  swirl.style.left   = cx;
  swirl.style.top    = cy;
  swirl.style.width  = '260px';
  swirl.style.height = '260px';
  dom.sceneContainer.appendChild(swirl);

  // Dark overlay (fades in after a pause); remove glow/swirl once fully black
  var overlay = document.createElement('div');
  overlay.id = 'win-overlay';
  dom.sceneContainer.appendChild(overlay);
  setTimeout(function() { overlay.classList.add('dark'); }, 5000);
  setTimeout(function() {
    if (glow.parentNode)  glow.parentNode.removeChild(glow);
    if (swirl.parentNode) swirl.parentNode.removeChild(swirl);
  }, 7600);

  // Credits (appear once overlay is dark)
  setTimeout(function() {
    var credits = document.createElement('div');
    credits.id = 'win-credits';
    credits.innerHTML =
      '<div id="win-credits-inner">' +
        '<h1>THE COLONY ISLANDS</h1>' +
        '<div class="win-spacer"></div>' +
        '<p class="win-message">' +
          'You lower the cross in the magical spring, and raise it to the skies.<br>' +
          'Something ancient and restless has been put to peace.<br>' +
          'The colonizers have vanished. The island is quiet once again.<br>' +
		  'George, you did well!' +
        '</p>' +
        '<div class="win-spacer"></div>' +
        '<div class="win-spacer"></div>' +
        '<h2>A retro-game by: <span style="color:#c8a84a">Extreme Power</span></h2>' +
        '<div class="win-spacer"></div>' +
        '<div class="win-spacer"></div>' +
        '<p class="win-message">Thank you for playing.</p>' +
        '<div class="win-spacer"></div>' +
        '<button id="win-replay">Play Again</button>' +
      '</div>';
    dom.sceneContainer.appendChild(credits);

    document.getElementById('win-replay').addEventListener('click', function() {
      location.reload();
    });

    // JS-driven scroll: starts below the container, stops when the
    // final content is fully in view rather than scrolling off.
    var inner      = document.getElementById('win-credits-inner');
    var containerH = credits.offsetHeight;
    var currentY   = containerH;
    var stopY;

    inner.style.transform = 'translateY(' + currentY + 'px)';

    requestAnimationFrame(function measure() {
      stopY = -(inner.offsetHeight - containerH + 80);
      scroll();
    });

    function scroll() {
      currentY -= 0.6;
      if (currentY <= stopY) {
        inner.style.transform = 'translateY(' + stopY + 'px)';
        return;
      }
      inner.style.transform = 'translateY(' + currentY + 'px)';
      requestAnimationFrame(scroll);
    }
  }, 6000);
}

function pickupItem(itemId) {
  if (state.inventory.length >= 8) { showMessage('Your hands are full.'); return false; }
  state.inventory.push(itemId);
  flyItemToInventory(itemId, lastClickPos.x, lastClickPos.y);
  return true;
}

function flyItemToInventory(itemKey, fromScreenX, fromScreenY) {
  var def = ITEMS[itemKey];
  if (!def) return;
  var slotIdx = state.inventory.indexOf(itemKey);
  if (slotIdx === -1 || slotIdx >= dom.invSlots.length) return;

  // Update scene immediately - item disappears and hotspots swap before the sprite flies
  var sc = SCENES[state.scene];
  renderOverlays(sc);
  renderHotspots(sc);

  // Convert screen coords → game-container coords (unscaled 1080×590 space)
  var gr    = dom.game.getBoundingClientRect();
  var scale = gr.width / GAME_W;
  function toGame(sx, sy) {
    return { x: (sx - gr.left) / scale, y: (sy - gr.top) / scale };
  }

  var slotRect = dom.invSlots[slotIdx].getBoundingClientRect();
  var from = toGame(fromScreenX, fromScreenY);
  var to   = toGame(
    slotRect.left + slotRect.width  / 2,
    slotRect.top  + slotRect.height / 2
  );

  var img = document.createElement('img');
  img.src = def.img;
  img.style.cssText =
    'position:absolute;' +
    'height:' + ITEM_H + 'px;' +
    'width:auto;' +
    'left:' + from.x + 'px;' +
    'top:'  + from.y + 'px;' +
    'transform:translate(-50%,-50%) scale(1.25);' +
    'opacity:1;' +
    'pointer-events:none;' +
    'z-index:200;' +
    'transition:none;' +
    'filter:drop-shadow(0 0 8px rgba(255,210,60,0.9));';
  dom.game.appendChild(img);

  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      img.style.transition =
        'left 0.42s ease-in-out,' +
        'top 0.42s cubic-bezier(0.4,0,0.8,1),' +
        'transform 0.42s ease-in,' +
        'opacity 0.15s ease-in 0.3s';
      img.style.left      = to.x + 'px';
      img.style.top       = to.y + 'px';
      img.style.transform = 'translate(-50%,-50%) scale(0.75)';
      img.style.opacity   = '0';
    });
  });

  setTimeout(function() {
    img.remove();
    renderInventory();
    var slot = dom.invSlots[slotIdx];
    slot.classList.add('inv-slot-flash');
    setTimeout(function() { slot.classList.remove('inv-slot-flash'); }, 350);
  }, 440);
}

function attemptCombine(itemA, itemB) {
  var key = [itemA, itemB].sort().join('+');
  var handler = COMBINATIONS[key];
  state.selectedItem = null;
  renderInventory();
  if (handler) {
    handler();
  } else {
    var msgs = COMBINE_FAILURES;
    showMessage(msgs[Math.floor(Math.random() * msgs.length)], 4000);
  }
}

function showMessage(text, duration) {
  if (duration === undefined) duration = 3200;
  dom.dialogText.textContent = text;
  dom.dialogBox.style.display = 'block';
  clearTimeout(dialogTimer);
  dialogTimer = setTimeout(function() {
    dom.dialogBox.style.display = 'none';
  }, duration);
}

function getSceneName(id) {
  var names = { 1: 'Green Field', 2: 'the Cave', 8: 'Bee Tree Field', 9: 'Ancient Ruins' };
  return names[id] || ('area ' + id);
}

// ════════════════════════════════════════════════════════════
//   DEBUG HOTSPOT TOOL  (press D to toggle)
// ════════════════════════════════════════════════════════════

var debugMode      = false;
var debugDrag      = null;  // rect/oval mode: { x1, y1 } in scene %
var debugLog       = [];    // array of {x,y,w,h}, {polygon:...}, or {oval:{cx,cy,rx,ry}} entries
var debugPolyMode  = false;
var debugOvalMode  = false;
var debugPolyPts   = [];    // [{x,y}] points in scene % (in progress)
var debugPolyCursor= null;  // {x,y} current cursor for preview rubber-band
var debugPolySvg   = null;  // live SVG preview element
var debugDblBlock  = false; // suppress the extra click fired just before dblclick

function initDebug() {
  document.addEventListener('keydown', function(e) {
    if (e.key === 'd' || e.key === 'D') { openDebug('rect'); return; }
    if (e.key === 'p' || e.key === 'P') { openDebug('poly'); return; }
    if (e.key === 'o' || e.key === 'O') { openDebug('oval'); return; }
    if (!debugMode) return;
    if (e.key === 'r' || e.key === 'R') setDebugInputMode('rect');
    if ((e.key === 'Enter' || e.key === ' ') && debugPolyMode) finishPolygon();
    if (e.key === 'Escape') {
      if (debugPolyMode && debugPolyPts.length) { cancelPolygon(); return; }
      openDebug(null); // close
    }
    if ((e.key === 'Backspace' || e.key === 'z') && debugPolyMode && debugPolyPts.length) {
      debugPolyPts.pop();
      renderPolyPreview();
      renderDebugPanel();
    }
  });

  // Rect mode: drag to mark area
  dom.debugOverlay.addEventListener('mousedown', function(e) {
    if (debugPolyMode) return;
    e.preventDefault();
    var p = clientToScenePct(e.clientX, e.clientY);
    debugDrag = { x1: p.x, y1: p.y };
    dom.debugRect.style.display = 'block';
    updateDebugRect(p.x, p.y, p.x, p.y);
  });
  dom.debugOverlay.addEventListener('mousemove', function(e) {
    var p = clientToScenePct(e.clientX, e.clientY);
    if (!debugPolyMode && debugDrag) { updateDebugRect(debugDrag.x1, debugDrag.y1, p.x, p.y); }
    if (debugPolyMode) { debugPolyCursor = p; renderPolyPreview(); }
  });
  dom.debugOverlay.addEventListener('mouseup', function(e) {
    if (debugPolyMode || !debugDrag) return;
    var p  = clientToScenePct(e.clientX, e.clientY);
    var x1 = Math.min(debugDrag.x1, p.x), y1 = Math.min(debugDrag.y1, p.y);
    var x2 = Math.max(debugDrag.x1, p.x), y2 = Math.max(debugDrag.y1, p.y);
    debugDrag = null;
    dom.debugRect.style.display = 'none';
    if ((x2 - x1) < 0.5 || (y2 - y1) < 0.5) return;
    var result;
    if (debugOvalMode) {
      result = { oval: { cx: pct1((x1+x2)/2), cy: pct1((y1+y2)/2), rx: pct1((x2-x1)/2), ry: pct1((y2-y1)/2) } };
      addDebugDrawnOval(result.oval);
    } else {
      result = { x: pct1(x1), y: pct1(y1), w: pct1(x2-x1), h: pct1(y2-y1) };
      addDebugDrawnRect(result);
    }
    debugLog.unshift(result);
    if (debugLog.length > 5) debugLog.pop();
    renderDebugPanel();
  });

  // Poly mode: click = add point, dblclick = finish
  dom.debugOverlay.addEventListener('click', function(e) {
    if (!debugPolyMode) return;
    if (debugDblBlock) { debugDblBlock = false; return; }
    var p = clientToScenePct(e.clientX, e.clientY);
    debugPolyPts.push({ x: pct1(p.x), y: pct1(p.y) });
    renderPolyPreview();
    renderDebugPanel();
  });
  dom.debugOverlay.addEventListener('dblclick', function(e) {
    if (!debugPolyMode) return;
    debugDblBlock = true;
    if (debugPolyPts.length) debugPolyPts.pop(); // undo point from 2nd click
    finishPolygon();
  });

  // Mode buttons injected into panel
  var modeRow = document.createElement('div');
  modeRow.id = 'debug-mode-row';
  ['rect', 'poly', 'oval'].forEach(function(m) {
    var btn = document.createElement('button');
    btn.id = 'debug-mode-' + m;
    btn.textContent = m.toUpperCase();
    btn.className = 'debug-mode-btn' + (m === 'rect' ? ' active' : '');
    btn.addEventListener('click', function(e) { e.stopPropagation(); setDebugInputMode(m); });
    modeRow.appendChild(btn);
  });
  dom.debugPanel.insertBefore(modeRow, dom.debugHistory);

  // Drag-to-move panel by its header
  var panelDrag = null;
  var header = document.getElementById('debug-header');
  header.style.cursor = 'grab';
  header.addEventListener('mousedown', function(e) {
    e.stopPropagation();
    var panel = dom.debugPanel;
    var rect  = panel.getBoundingClientRect();
    panelDrag = { offX: e.clientX - rect.left, offY: e.clientY - rect.top };
    header.style.cursor = 'grabbing';
    panel.style.right = 'auto';
    panel.style.top   = rect.top + 'px';
    panel.style.left  = rect.left + 'px';
  });
  document.addEventListener('mousemove', function(e) {
    if (!panelDrag) return;
    dom.debugPanel.style.left = (e.clientX - panelDrag.offX) + 'px';
    dom.debugPanel.style.top  = (e.clientY - panelDrag.offY) + 'px';
  });
  document.addEventListener('mouseup', function() {
    if (!panelDrag) return; panelDrag = null; header.style.cursor = 'grab';
  });
}

// open(mode): 'rect' | 'poly' opens in that mode; null closes
function openDebug(mode) {
  if (mode === null) {
    debugMode = false;
  } else if (!debugMode) {
    debugMode = true;
  }
  dom.debugOverlay.style.display = debugMode ? 'block' : 'none';
  dom.debugPanel.style.display   = debugMode ? 'block' : 'none';
  if (debugMode && mode) setDebugInputMode(mode);
  if (!debugMode) {
    dom.debugRect.style.display = 'none';
    cancelPolygon();
    removePolySvg();
    dom.sceneContainer.querySelectorAll('.debug-drawn-rect').forEach(function(el) { el.remove(); });
  }
}

function setDebugInputMode(mode) {
  debugPolyMode = (mode === 'poly');
  debugOvalMode = (mode === 'oval');
  ['rect', 'poly', 'oval'].forEach(function(m) {
    var btn = document.getElementById('debug-mode-' + m);
    if (btn) btn.classList.toggle('active', m === mode);
  });
  dom.debugRect.style.borderRadius = debugOvalMode ? '50%' : '0';
  document.getElementById('debug-hint').textContent = debugPolyMode
    ? '(click points, dbl-click to finish)'
    : '(drag to mark area)';
  if (debugPolyMode) { createPolySvg(); }
  else               { cancelPolygon(); removePolySvg(); }
}

// ── Coordinate helpers ────────────────────────────────────────
function clientToScenePct(clientX, clientY) {
  var r = dom.sceneContainer.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(100, (clientX - r.left) / r.width  * 100)),
    y: Math.max(0, Math.min(100, (clientY - r.top)  / r.height * 100))
  };
}

function pct1(v) { return Math.round(v * 10) / 10; }

// ── Rect helpers ──────────────────────────────────────────────
function updateDebugRect(x1, y1, x2, y2) {
  dom.debugRect.style.left   = Math.min(x1, x2) + '%';
  dom.debugRect.style.top    = Math.min(y1, y2) + '%';
  dom.debugRect.style.width  = Math.abs(x2 - x1) + '%';
  dom.debugRect.style.height = Math.abs(y2 - y1) + '%';
}

function addDebugDrawnRect(r) {
  var div = document.createElement('div');
  div.className = 'debug-drawn-rect';
  div.style.left = r.x + '%'; div.style.top    = r.y + '%';
  div.style.width= r.w + '%'; div.style.height = r.h + '%';
  dom.sceneContainer.appendChild(div);
}

function addDebugDrawnOval(o) {
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.className = 'debug-drawn-rect';
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:91;';
  var el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  el.setAttribute('cx', o.cx); el.setAttribute('cy', o.cy);
  el.setAttribute('rx', o.rx); el.setAttribute('ry', o.ry);
  el.setAttribute('fill', 'rgba(255,234,0,0.06)');
  el.setAttribute('stroke', 'rgba(255,234,0,0.5)');
  el.setAttribute('stroke-width', '1.5');
  el.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.appendChild(el);
  dom.sceneContainer.appendChild(svg);
}

// ── Poly helpers ──────────────────────────────────────────────
function createPolySvg() {
  if (debugPolySvg) return;
  debugPolySvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  debugPolySvg.setAttribute('viewBox', '0 0 100 100');
  debugPolySvg.setAttribute('preserveAspectRatio', 'none');
  debugPolySvg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:95;';
  dom.sceneContainer.appendChild(debugPolySvg);
}

function removePolySvg() {
  if (debugPolySvg && debugPolySvg.parentNode) debugPolySvg.parentNode.removeChild(debugPolySvg);
  debugPolySvg = null;
}

function svgEl(tag, attrs) {
  var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.keys(attrs).forEach(function(k) { el.setAttribute(k, attrs[k]); });
  return el;
}

function renderPolyPreview() {
  if (!debugPolySvg) return;
  debugPolySvg.innerHTML = '';
  var pts = debugPolyPts;
  if (!pts.length) return;
  // Edges between placed points
  for (var i = 1; i < pts.length; i++) {
    debugPolySvg.appendChild(svgEl('line', {
      x1: pts[i-1].x, y1: pts[i-1].y, x2: pts[i].x, y2: pts[i].y,
      stroke: '#00e5ff', 'stroke-width': '0.3', 'vector-effect': 'non-scaling-stroke'
    }));
  }
  // Dashed closing edge preview (last → first)
  if (pts.length >= 3) {
    debugPolySvg.appendChild(svgEl('line', {
      x1: pts[pts.length-1].x, y1: pts[pts.length-1].y, x2: pts[0].x, y2: pts[0].y,
      stroke: 'rgba(0,229,255,0.3)', 'stroke-width': '0.3',
      'stroke-dasharray': '0.8 0.8', 'vector-effect': 'non-scaling-stroke'
    }));
  }
  // Rubber-band from last point to cursor
  if (debugPolyCursor) {
    debugPolySvg.appendChild(svgEl('line', {
      x1: pts[pts.length-1].x, y1: pts[pts.length-1].y,
      x2: debugPolyCursor.x,   y2: debugPolyCursor.y,
      stroke: 'rgba(0,229,255,0.45)', 'stroke-width': '0.25',
      'stroke-dasharray': '0.6 0.6', 'vector-effect': 'non-scaling-stroke'
    }));
  }
  // Point dots (first = yellow, rest = cyan)
  pts.forEach(function(p, i) {
    debugPolySvg.appendChild(svgEl('circle', {
      cx: p.x, cy: p.y, r: '0.8',
      fill: i === 0 ? '#ffea00' : '#00e5ff',
      stroke: '#000', 'stroke-width': '0.2', 'vector-effect': 'non-scaling-stroke'
    }));
  });
}

function finishPolygon() {
  if (debugPolyPts.length < 3) { cancelPolygon(); return; }
  var pts = debugPolyPts.slice();
  cancelPolygon();
  debugLog.unshift({ polygon: pts });
  if (debugLog.length > 5) debugLog.pop();
  addDebugDrawnPoly(pts);
  renderDebugPanel();
}

function cancelPolygon() {
  debugPolyPts    = [];
  debugPolyCursor = null;
  renderPolyPreview();
}

function addDebugDrawnPoly(pts) {
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.className = 'debug-drawn-rect'; // reuse class so toggleDebug cleans it up
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:91;';
  svg.appendChild(svgEl('polygon', {
    points: pts.map(function(p) { return p.x + ',' + p.y; }).join(' '),
    fill: 'rgba(255,234,0,0.06)', stroke: 'rgba(255,234,0,0.5)',
    'stroke-width': '1.5', 'vector-effect': 'non-scaling-stroke'
  }));
  dom.sceneContainer.appendChild(svg);
}

// ── Panel rendering ───────────────────────────────────────────
function renderDebugPanel() {
  dom.debugHistory.innerHTML = '';
  debugLog.forEach(function(entry, i) {
    var isLatest = i === 0;
    var div = document.createElement('div');
    div.className = 'debug-entry' + (isLatest ? ' latest' : '');

    var labelRow = document.createElement('div');
    labelRow.className = 'debug-label-row';

    var label = document.createElement('div');
    label.className = 'debug-label';
    label.textContent = isLatest ? '▶ latest' : '#' + (i + 1);

    var btn = document.createElement('button');
    btn.className = 'debug-copy'; btn.textContent = '⧉'; btn.title = 'Copy to clipboard';
    btn.addEventListener('click', function() {
      var text = entry.polygon
        ? 'polygon: [\n' + entry.polygon.map(function(p) { return '  [' + p.x + ', ' + p.y + ']'; }).join(',\n') + '\n]'
        : entry.oval
          ? 'oval: { cx: ' + entry.oval.cx + ', cy: ' + entry.oval.cy + ', rx: ' + entry.oval.rx + ', ry: ' + entry.oval.ry + ' }'
          : 'x: ' + entry.x + ', y: ' + entry.y + ', w: ' + entry.w + ', h: ' + entry.h;
      navigator.clipboard.writeText(text).then(function() {
        btn.textContent = '✓';
        setTimeout(function() { btn.textContent = '⧉'; }, 1000);
      });
    });

    labelRow.appendChild(label);
    labelRow.appendChild(btn);

    var code = document.createElement('div');
    if (entry.polygon) {
      code.textContent = 'polygon · ' + entry.polygon.length + ' pts';
      code.title = entry.polygon.map(function(p) { return '[' + p.x + ',' + p.y + ']'; }).join(' ');
    } else if (entry.oval) {
      code.textContent = 'oval  cx:' + entry.oval.cx + ' cy:' + entry.oval.cy + '  rx:' + entry.oval.rx + ' ry:' + entry.oval.ry;
    } else {
      code.textContent = 'x:' + entry.x + ', y:' + entry.y + ', w:' + entry.w + ', h:' + entry.h;
    }
    div.appendChild(labelRow);
    div.appendChild(code);
    dom.debugHistory.appendChild(div);
  });

  // Live point count while tracing
  if (debugPolyMode && debugPolyPts.length) {
    var live = document.createElement('div');
    live.style.cssText = 'padding:4px 0;opacity:0.55;font-size:10px;';
    live.textContent = debugPolyPts.length + ' pt' + (debugPolyPts.length === 1 ? '' : 's')
      + ' - dbl-click or Enter to finish';
    dom.debugHistory.appendChild(live);
  }
}
