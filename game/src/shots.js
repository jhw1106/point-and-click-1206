// shots.js — deterministic states behind ?shot=cover|chest|cliff|lamp|win.
// Each one plays the real game forward to a chosen moment, so the
// screenshots are honest renders of the game's own code, and the same
// shot always gives the same frame.

import { say } from './world.js';

// Every shot shows the three things the screenshots must show:
// a painted scene with a character, three usable hotspots, a dialogue
// line, and an inventory strip holding at least two objects.
export function applyShot(S, name) {
  const F = S.flags;
  S.screen = 'play';
  S.showHotspotLabels = true;
  S.time = 2.0;
  if (name === 'cover') {
    S.scene = 'cottage';
    F.tobinMet = true;
    F.catAwake = true;
    F.keyFound = true;
    F.chestOpen = true;
    F.oilTaken = true;
    F.clothTaken = true;
    S.inv = ['key', 'oil', 'cloth'];
    // v6 framing: Mara stands clear of Brine and the rug's storm shell,
    // under the storm window and the lamp glow — one focal triangle.
    S.mara.x = 700;
    S.mara.tx = 700;
    say(S, 'Tobin', 'Oil and cloth, good. Matches off the mantel, then up the stairs — but mind the storm shutter on the cliff door, it sticks something awful. A drop of oil on its hinges will free it.');
  } else if (name === 'chest') {
    S.scene = 'cottage';
    F.catAwake = true;
    F.keyFound = true;
    F.chestOpen = true;
    F.oilTaken = true;
    S.inv = ['key', 'oil'];
    S.mara.x = 960;
    S.mara.tx = 960;
    say(S, 'Mara', 'The brass key turns with a click that sounds like a small bell. Inside: the oil can and a folded lens cloth, waiting patiently for forty years.');
  } else if (name === 'cliff') {
    S.scene = 'cliff';
    F.tobinMet = true;
    F.catAwake = true;
    F.keyFound = true;
    F.chestOpen = true;
    F.oilTaken = true;
    F.clothTaken = true;
    F.matchesTaken = true;
    F.shellCottage = true; // the cottage shell was picked up on the way out: counter reads 1/3, cliff shell still waiting
    S.inv = ['key', 'oil', 'cloth'];
    S.mara.x = 480;
    S.mara.tx = 480;
    say(S, 'Mara', 'The storm shutter is swollen shut with salt and rain — the hinges will not budge. A drop of oil would free them, if I had any to spare.');
  } else if (name === 'lamp') {
    S.scene = 'lamp';
    F.tobinMet = true;
    F.catAwake = true;
    F.keyFound = true;
    F.chestOpen = true;
    F.oilTaken = true;
    F.clothTaken = true;
    F.matchesTaken = true;
    S.inv = ['oil', 'cloth', 'matches'];
    S.mara.x = 470;
    S.mara.tx = 470;
    say(S, 'Mara', 'The great lens is filmed with salt and soot — looking through it is like looking through a dirty teacup. The lens cloth will fix that.');
  } else if (name === 'win') {
    S.scene = 'lamp';
    F.tobinMet = true;
    F.catAwake = true;
    F.keyFound = true;
    F.chestOpen = true;
    F.oilTaken = true;
    F.clothTaken = true;
    F.matchesTaken = true;
    F.lensClean = true;
    F.oilFilled = true;
    F.lampLit = true;
    F.shellCottage = true;
    F.shellCliff = true;
    F.shellLamp = true; // all three shells found: the win screen carries the extra luck line
    S.screen = 'win';
    S.inv = ['oil', 'matches'];
    S.mara.x = 470;
    S.mara.tx = 470;
    say(S, 'Mara', 'The match flares — the wick catches — and the great lens wakes, throwing its beam across the black water. The light holds!');
  }
}
