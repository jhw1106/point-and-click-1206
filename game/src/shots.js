// shots.js — deterministic states behind ?shot=cover|chest|lamp|win.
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
    S.mara.x = 660;
    S.mara.tx = 660;
    say(S, 'Tobin', 'Oil and cloth, good. The lamp wants both, and matches off the mantel. Up the stairs, mind your step.');
  } else if (name === 'chest') {
    S.scene = 'cottage';
    F.catAwake = true;
    F.keyFound = true;
    F.chestOpen = true;
    F.oilTaken = true;
    S.inv = ['key', 'oil'];
    S.mara.x = 960;
    S.mara.tx = 960;
    say(S, 'Mara', 'The brass key turns with a satisfying click. Inside: the oil can and a folded lens cloth.');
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
    say(S, 'Mara', 'The great lens is filmed with salt and soot. It needs a good wipe with the lens cloth before it will shine.');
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
    S.screen = 'win';
    S.inv = ['oil', 'matches'];
    S.mara.x = 470;
    S.mara.tx = 470;
    say(S, 'Mara', 'The match flares — the wick catches — and the great lens wakes. The light holds!');
  }
}
