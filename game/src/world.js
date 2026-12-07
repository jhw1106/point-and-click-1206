// world.js — Emberwick Light's state, items, hotspots and story.
// Scenes and hotspots are data; the puzzle is a small chain of flags,
// and Tobin the sailor remembers what the player has already done.

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Small, warm from the cat’s fur.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, sloshing full.' },
  cloth: { id: 'cloth', name: 'Lens cloth', blurb: 'Soft linen, for the great lens.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of long matches.' },
};

export function freshState() {
  return {
    screen: 'title', // title | play | win
    scene: 'cottage',
    flags: {
      tobinMet: false,
      catAwake: false,
      keyFound: false,
      chestOpen: false,
      oilTaken: false,
      clothTaken: false,
      matchesTaken: false,
      lensClean: false,
      oilFilled: false,
      lampLit: false,
    },
    inv: [], // item ids in order taken
    selected: null, // selected inventory item id
    dlg: null, // {speaker, text, queue:[lines]}
    mara: { x: 640, tx: 640, walkPhase: 0, facing: 1, pending: null },
    hover: null,
    showHotspotLabels: false,
    time: 0,
    winAt: 0,
  };
}

export function say(S, speaker, text, queue) {
  S.dlg = { speaker, text, queue: queue || [] };
}

export function advanceDlg(S) {
  if (!S.dlg) return false;
  if (S.dlg.queue.length > 0) {
    const next = S.dlg.queue.shift();
    S.dlg.speaker = next[0];
    S.dlg.text = next[1];
    return true;
  }
  S.dlg = null;
  return false;
}

export function takeItem(S, id) {
  if (!S.inv.includes(id)) S.inv.push(id);
  S.flags[`${id}Taken`] = true;
}

// ---- Tobin's memory: his lines change with what the player has done ----

export function tobinLines(S) {
  const F = S.flags;
  if (F.lampLit) {
    return ['Tobin', 'She burns bright, Mara! That ship will see us now. You did your old uncle proud.'];
  }
  if (F.oilFilled) {
    return ['Tobin', 'The lamp’s full of oil. Strike a match, girl — and mind the lens is clean, or the light will smoke.'];
  }
  if (F.chestOpen) {
    return ['Tobin', 'Oil and cloth, good. The lamp wants both, and matches off the mantel. Up the stairs, mind your step.'];
  }
  if (F.keyFound) {
    return ['Tobin', 'Ah, the brass key! The sea chest holds the oil, I reckon. Brine only stole it because it jingles.'];
  }
  if (F.tobinMet) {
    return ['Tobin', 'The ship’s coming in too close to the rocks, Mara. Brine the cat’s been at my key again — check under his paws.'];
  }
  F.tobinMet = true;
  return ['Tobin', 'Evening, Mara. That ship out there is running before the storm, and our lamp’s dark. The oil’s in the sea chest — but Brine’s hidden the key again, the little thief.'];
}

// ---- hotspot actions ----

function cottageHotspots() {
  return [
    {
      id: 'window', label: 'Storm window', x: 720, y: 70, w: 290, h: 310,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        say(S, 'Mara', F.lampLit
          ? 'The ship is turning away from the rocks, sails full. The light did it.'
          : 'Rain lashes the glass. Out past the breakers a ship is running for the harbour — straight for the rocks. The lamp must burn tonight.');
      },
    },
    {
      id: 'fireplace', label: 'Fireplace', x: 40, y: 180, w: 230, h: 300,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'The fire pops and sighs. It has kept this cottage warm for forty winters — but it cannot light the great lamp.');
      },
    },
    {
      id: 'mantel', label: 'Mantel', x: 180, y: 120, w: 80, h: 44,
      enabled: (S) => !S.flags.matchesTaken,
      action(S) {
        takeItem(S, 'matches');
        say(S, 'Mara', 'A box of long matches from the mantel. One strike is all the lamp will need.');
      },
    },
    {
      id: 'tobin', label: 'Old Tobin', x: 320, y: 280, w: 160, h: 220,
      enabled: () => true,
      action(S) {
        const [sp, tx] = tobinLines(S);
        say(S, sp, tx);
      },
    },
    {
      id: 'cat', label: 'Brine the cat', x: 520, y: 420, w: 170, h: 80,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        if (!F.catAwake) {
          F.catAwake = true;
          F.keyFound = true;
          say(S, 'Brine', 'Mrrp! (Brine stretches, yawns — and something brass jingles out from under his paws.)', [
            ['Mara', 'The brass key! You thieving little furball.'],
          ]);
          takeItem(S, 'key');
        } else if (!F.chestOpen) {
          say(S, 'Brine', 'Purrr. (Brine kneads the rug, very pleased with himself.)');
        } else {
          say(S, 'Brine', 'Mrrp. (Brine watches the fire, tail-tip flicking, as if he lit the lamp himself.)');
        }
      },
    },
    {
      id: 'chest', label: 'Sea chest', x: 1020, y: 400, w: 155, h: 100,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        if (!F.chestOpen) {
          say(S, 'Mara', F.keyFound
            ? 'The chest is locked. The brass key should fit — use it on the chest.'
            : 'The sea chest is locked tight, and the key is missing. Brine has been sniffing around it all evening…');
          return;
        }
        if (!F.oilTaken) {
          takeItem(S, 'oil');
          say(S, 'Mara', 'Inside: the oil can, still heavy, and a folded lens cloth. Everything the lamp needs.');
          return;
        }
        if (!F.clothTaken) {
          takeItem(S, 'cloth');
          say(S, 'Mara', 'The lens cloth — soft linen, for wiping the great lens clean.');
          return;
        }
        say(S, 'Mara', 'The chest is empty now, save for the smell of salt and old rope.');
      },
    },
    {
      id: 'lantern', label: 'Hanging lantern', x: 1072, y: 88, w: 48, h: 52,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'A little lantern for the stairs. It burns low — I save its oil for the great lamp.');
      },
    },
    {
      id: 'stairs', label: 'Stairs to the lamp', x: 1186, y: 140, w: 86, h: 360,
      enabled: () => true,
      action(S) {
        S.scene = 'lamp';
        S.mara.x = 200;
        S.mara.tx = 200;
        say(S, 'Mara', 'Up the winding stair, where the great lens waits in the dark.');
      },
    },
  ];
}

function lampHotspots() {
  return [
    {
      id: 'lens', label: 'Great lens', x: 520, y: 140, w: 240, h: 240,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        if (F.lampLit) {
          say(S, 'Mara', 'The lens throws its beam across the water, bright as a second moon.');
        } else if (!F.lensClean) {
          say(S, 'Mara', 'The great lens is filmed with salt and soot. It needs a good wipe with the lens cloth before it will shine.');
        } else {
          say(S, 'Mara', 'The lens gleams, clean as new glass. Now it only wants oil and a flame.');
        }
      },
    },
    {
      id: 'reservoir', label: 'Oil reservoir', x: 780, y: 400, w: 90, h: 80,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        if (F.lampLit) {
          say(S, 'Mara', 'The reservoir feeds the flame, steady and full.');
        } else if (!F.oilFilled) {
          say(S, 'Mara', 'The reservoir is dry as a bone. The oil can will fill it — use it here.');
        } else {
          say(S, 'Mara', 'The reservoir is full. Now the lamp only wants a match.');
        }
      },
    },
    {
      id: 'crank', label: 'Lamp crank', x: 880, y: 420, w: 70, h: 70,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'The crank raises and lowers the lamp. It squeaks, but it turns — the old girl is ready.');
      },
    },
    {
      id: 'lampwindow', label: 'Lamp-room window', x: 860, y: 90, w: 250, h: 260,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        say(S, 'Mara', F.lampLit
          ? 'Through the glass the ship is turning, safe and away. We did it.'
          : 'From up here the whole black sea is visible — and the ship, closer to the rocks with every wave.');
      },
    },
    {
      id: 'stairsdown', label: 'Stairs down', x: 56, y: 200, w: 108, h: 300,
      enabled: () => true,
      action(S) {
        S.scene = 'cottage';
        S.mara.x = 1150;
        S.mara.tx = 1150;
        say(S, 'Mara', 'Back down to the warm cottage. The lamp still waits, if it is not lit yet.');
      },
    },
  ];
}

export function hotspotsFor(S) {
  return S.scene === 'cottage' ? cottageHotspots() : lampHotspots();
}

// ---- using an inventory item on a hotspot ----

export function useItemOn(S, itemId, hotId) {
  const F = S.flags;
  const refuse = (line) => say(S, 'Mara', line);
  if (itemId === 'key' && hotId === 'chest' && S.scene === 'cottage') {
    if (F.chestOpen) return refuse('The chest is already open.');
    F.chestOpen = true;
    S.selected = null;
    say(S, 'Mara', 'The brass key turns with a satisfying click. Inside: the oil can and a folded lens cloth.');
    return;
  }
  if (itemId === 'oil' && hotId === 'reservoir' && S.scene === 'lamp') {
    if (F.oilFilled) return refuse('The reservoir is already full.');
    F.oilFilled = true;
    S.inv = S.inv.filter((i) => i !== 'oil');
    S.selected = null;
    say(S, 'Mara', 'Glug, glug — the reservoir fills to the brim. One match and the lamp will burn.');
    return;
  }
  if (itemId === 'cloth' && hotId === 'lens' && S.scene === 'lamp') {
    if (F.lensClean) return refuse('The lens is already spotless.');
    F.lensClean = true;
    S.inv = S.inv.filter((i) => i !== 'cloth');
    S.selected = null;
    say(S, 'Mara', 'I wipe the great lens in slow circles until it gleams. Now the light will carry for miles.');
    return;
  }
  if (itemId === 'matches' && hotId === 'lens' && S.scene === 'lamp') {
    if (F.lampLit) return refuse('The lamp is already burning bright.');
    if (!F.oilFilled) return refuse('The lamp is dry — fill the reservoir with oil first, or the match will only smoke.');
    if (!F.lensClean) return refuse('The lens is still filmed with salt. The flame would burn smoky and weak — clean the lens first.');
    F.lampLit = true;
    S.screen = 'win';
    S.winAt = S.time;
    say(S, 'Mara', 'The match flares — the wick catches — and the great lens wakes. The light holds!');
    return;
  }
  if (itemId === 'matches' && hotId === 'fireplace') {
    return refuse('The fire is already burning. The matches are for the lamp, not the hearth.');
  }
  if (itemId === 'oil' && hotId === 'cat') {
    return refuse('Brine sniffs the oil can and sneezes. No, the oil is for the lamp.');
  }
  if (itemId === 'cloth' && hotId === 'cat') {
    return refuse('Brine purrs as I wipe his ear. He does not mind at all — but the lens still needs this cloth.');
  }
  if (itemId === 'key' && hotId === 'stairs') {
    return refuse('The stair door is already open. No key needed.');
  }
  return refuse('That does not work here.');
}

// Win screen text, drawn by main.js.
export const WIN_LINES = [
  'The beam sweeps out across the black water,',
  'and the ship turns away from the rocks, safe.',
  'Emberwick is safe tonight — because the lamp burns.',
];
