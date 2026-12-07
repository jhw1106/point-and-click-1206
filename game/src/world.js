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
      shutterOiled: false,
      lensClean: false,
      oilFilled: false,
      lampLit: false,
      shellCottage: false,
      shellCliff: false,
      shellLamp: false,
      shellTale: false,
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

// ---- storm shells: an optional collectible side-quest, one per scene ----
// The shells are never inventory items and never block the lamp chain;
// they only count in the strip and earn a word with Old Tobin.

export function shellCount(S) {
  const F = S.flags;
  return (F.shellCottage ? 1 : 0) + (F.shellCliff ? 1 : 0) + (F.shellLamp ? 1 : 0);
}

export function allShells(S) {
  return shellCount(S) === 3;
}

// One line per shell found, shared by the three shell hotspots.
export function shellFoundLine(S, where) {
  const n = shellCount(S);
  if (n === 3) {
    return 'The third storm shell — the set is complete. Tobin will want to hear about this; the old keepers say three shells keep a lighthouse lucky.';
  }
  const lines = {
    cottage: 'A storm shell, pink as a sunrise, lying on the rug of all places. The old keepers say three of them keep a lighthouse lucky.',
    cliff: 'A storm shell tucked between the rocks, still humming with the sea. The old keepers say three of them keep a lighthouse lucky.',
    lamp: 'A storm shell on the lamp-room floor — how did it get up here? The wind, most likely, showing off.',
  };
  return `${lines[where]} That makes ${n} of three.`;
}

// ---- Tobin's memory: his lines change with what the player has done ----

export function tobinLines(S) {
  const F = S.flags;
  if (allShells(S) && !F.shellTale) {
    F.shellTale = true;
    return ['Tobin', 'Three storm shells, Mara — one from each corner of this old lighthouse. The sea gives them only to keepers it trusts. Keep them close, and the light will never want for luck.', [['Mara', 'Then the lighthouse keeps its luck — and so do we, uncle.']]];
  }
  if (F.lampLit) {
    return ['Tobin', 'She burns bright, Mara! That ship can see us all the way to the next county. Your old uncle is proud — and so is the cat, though he would never admit it.'];
  }
  if (F.oilFilled) {
    return ['Tobin', 'The lamp is full of oil. Strike your match — but if that lens is not clean, the light will smoke like a wet bonfire.'];
  }
  if (F.chestOpen) {
    return ['Tobin', 'Oil and cloth, good. Matches off the mantel, then up the stairs — but mind the storm shutter on the cliff door, it sticks something awful. A drop of oil on its hinges will free it.'];
  }
  if (F.keyFound) {
    return ['Tobin', 'Ah, the brass key! Jingly thing, that is why he took it. The chest holds the oil — open it, and mind the cloth, it is older than me.'];
  }
  if (F.tobinMet) {
    return ['Tobin', 'That ship is close enough to count its barnacles, Mara. Brine has been at my key again — check under his paws. He only steals what jingles, the magpie.'];
  }
  F.tobinMet = true;
  return ['Tobin', 'Evening, Mara. That ship is running before the storm with no light to steer by — and our lamp is dark as a cellar. The oil is in the sea chest. The key? Brine stole it again. The cat runs this lighthouse, I just live here.'];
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
          : 'Rain lashes the glass. Out past the breakers a ship is running for the harbour — straight for the rocks. If the lamp stays dark tonight, that ship stays on the rocks.');
      },
    },
    {
      id: 'fireplace', label: 'Fireplace', x: 40, y: 180, w: 230, h: 300,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'The fire pops and sighs. Forty winters it has warmed this cottage — and not once has it offered to light the lamp. Typical.');
      },
    },
    {
      id: 'mantel', label: 'Mantel', x: 180, y: 120, w: 80, h: 44,
      enabled: (S) => !S.flags.matchesTaken,
      action(S) {
        takeItem(S, 'matches');
        say(S, 'Mara', 'Long matches, dry as a bone. One strike is all the lamp will ever need — assuming the lens is clean and the oil is in.');
      },
    },
    {
      id: 'tobin', label: 'Old Tobin', x: 320, y: 280, w: 160, h: 220,
      enabled: () => true,
      action(S) {
        const [sp, tx, q] = tobinLines(S);
        say(S, sp, tx, q);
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
            ['Mara', 'The brass key! You thieving little furball. Caught red-pawed, and you do not even look sorry.'],
          ]);
          takeItem(S, 'key');
        } else if (!F.chestOpen) {
          say(S, 'Brine', 'Purrr. (Brine kneads the rug, smug as a mayor.)');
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
            ? 'The chest is locked. The brass key should fit — if I can stop Brine from stealing it again.'
            : 'The sea chest is locked tight, and the key has vanished. Brine has been sniffing around it all evening with the face of a cat who knows exactly where it is.');
          return;
        }
        if (!F.oilTaken) {
          takeItem(S, 'oil');
          say(S, 'Mara', 'Inside: the oil can, heavy as a promise, and a folded lens cloth. Everything the lamp needs, smelling faintly of salt.');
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
      id: 'shellCottage', label: 'Storm shell', x: 730, y: 470, w: 64, h: 44,
      enabled: (S) => !S.flags.shellCottage,
      action(S) {
        S.flags.shellCottage = true;
        say(S, 'Mara', shellFoundLine(S, 'cottage'));
      },
    },
    {
      id: 'lantern', label: 'Hanging lantern', x: 1072, y: 88, w: 48, h: 52,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'A little lantern for the stairs. It burns low — I save its oil for the great lamp. Priorities, little lantern.');
      },
    },
    {
      id: 'stairs', label: 'Stairs to the cliff path', x: 1186, y: 140, w: 86, h: 360,
      enabled: () => true,
      action(S) {
        S.scene = 'cliff';
        S.mara.x = 200;
        S.mara.tx = 200;
        say(S, 'Mara', 'Out onto the cliff path, where the rain comes in sideways and the sea shouts at the rocks. The lamp room is past the storm shutter.');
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
          say(S, 'Mara', 'The great lens is filmed with salt and soot — looking through it is like looking through a dirty teacup. The lens cloth will fix that.');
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
        say(S, 'Mara', 'The crank raises and lowers the lamp. It squeaks, but it turns — the old girl is ready, and she knows it.');
      },
    },
    {
      id: 'lampwindow', label: 'Lamp-room window', x: 860, y: 90, w: 250, h: 260,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        say(S, 'Mara', F.lampLit
          ? 'Through the glass the ship is turning, safe and away. We did it.'
          : 'From up here the whole black sea is visible — and the ship, closer to the rocks with every wave. No pressure, then.');
      },
    },
    {
      id: 'shellLamp', label: 'Storm shell', x: 300, y: 460, w: 64, h: 44,
      enabled: (S) => !S.flags.shellLamp,
      action(S) {
        S.flags.shellLamp = true;
        say(S, 'Mara', shellFoundLine(S, 'lamp'));
      },
    },
    {
      id: 'stairsdown', label: 'Steps down to the cliff', x: 56, y: 200, w: 108, h: 300,
      enabled: () => true,
      action(S) {
        S.scene = 'cliff';
        S.mara.x = 1100;
        S.mara.tx = 1100;
        say(S, 'Mara', 'Down the steps to the cliff path. The cottage is warm and close — but the lamp still waits.');
      },
    },
  ];
}

function cliffHotspots() {
  return [
    {
      id: 'cliffsea', label: 'Cliff edge', x: 420, y: 210, w: 360, h: 150,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        say(S, 'Mara', F.lampLit
          ? 'From the cliff edge the ship is turning, safe and away, sails full in the rain. The light did it.'
          : 'From the cliff edge the whole black sea is laid out — and the ship, running before the storm, straight for the rocks. No pressure, then.');
      },
    },
    {
      id: 'boathouse', label: 'Boathouse', x: 110, y: 250, w: 290, h: 250,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'Brine has followed me out here — of course he has. He is sitting on the rowboat like a small ginger admiral, supervising the storm.');
      },
    },
    {
      id: 'gull', label: 'Storm gull', x: 230, y: 190, w: 90, h: 70,
      enabled: () => true,
      action(S) {
        say(S, 'Mara', 'The storm gull screams over the waves, wings flat against the wind. The ship is closer to the rocks than I like — the lamp cannot wait.');
      },
    },
    {
      id: 'shutter', label: 'Storm shutter', x: 1020, y: 150, w: 180, h: 350,
      enabled: () => true,
      action(S) {
        const F = S.flags;
        if (!F.shutterOiled) {
          say(S, 'Mara', 'The storm shutter is swollen shut with salt and rain — the hinges will not budge. A drop of oil would free them, if I had any to spare.');
          return;
        }
        S.scene = 'lamp';
        S.mara.x = 200;
        S.mara.tx = 200;
        say(S, 'Mara', 'The shutter swings open on its oiled hinges. Up the last steps, where the great lens waits in the dark, probably judging me.');
      },
    },
    {
      id: 'shellCliff', label: 'Storm shell', x: 620, y: 450, w: 64, h: 44,
      enabled: (S) => !S.flags.shellCliff,
      action(S) {
        S.flags.shellCliff = true;
        say(S, 'Mara', shellFoundLine(S, 'cliff'));
      },
    },
    {
      id: 'pathback', label: 'Steps down to the cottage', x: 780, y: 400, w: 120, h: 100,
      enabled: () => true,
      action(S) {
        S.scene = 'cottage';
        S.mara.x = 1150;
        S.mara.tx = 1150;
        say(S, 'Mara', 'Back down the steps to the warm cottage. The lamp still waits, if it is not lit yet.');
      },
    },
  ];
}

export function hotspotsFor(S) {
  if (S.scene === 'cottage') return cottageHotspots();
  if (S.scene === 'cliff') return cliffHotspots();
  return lampHotspots();
}

// ---- using an inventory item on a hotspot ----

export function useItemOn(S, itemId, hotId) {
  const F = S.flags;
  const refuse = (line) => say(S, 'Mara', line);
  if (itemId === 'key' && hotId === 'chest' && S.scene === 'cottage') {
    if (F.chestOpen) return refuse('The chest is already open.');
    F.chestOpen = true;
    S.selected = null;
    say(S, 'Mara', 'The brass key turns with a click that sounds like a small bell. Inside: the oil can and a folded lens cloth, waiting patiently for forty years.');
    return;
  }
  if (itemId === 'oil' && hotId === 'shutter' && S.scene === 'cliff') {
    if (F.shutterOiled) return refuse('The hinges are already oiled and loose.');
    F.shutterOiled = true;
    S.selected = null;
    say(S, 'Mara', 'I tip a little oil onto the salt-swollen hinges. They sigh, loosen — the shutter will swing now. The can still holds plenty for the lamp.');
    return;
  }
  if (itemId === 'key' && hotId === 'shutter') {
    return refuse('The brass key fits the sea chest, not this shutter. Salt-swollen hinges want oil, not keys.');
  }
  if (itemId === 'matches' && hotId === 'shutter') {
    return refuse('The shutter is wet through — a match would only hiss. Oil, not fire, frees a salt-swollen hinge.');
  }
  if (itemId === 'cloth' && hotId === 'shutter') {
    return refuse('I wipe the shutter. It stays jammed — salt in the hinges, not dirt on the wood.');
  }
  if (itemId === 'oil' && hotId === 'reservoir' && S.scene === 'lamp') {
    if (F.oilFilled) return refuse('The reservoir is already full.');
    F.oilFilled = true;
    S.inv = S.inv.filter((i) => i !== 'oil');
    S.selected = null;
    say(S, 'Mara', 'Glug, glug — the reservoir fills to the brim, sloshing like a happy kettle. One match and the lamp will burn.');
    return;
  }
  if (itemId === 'cloth' && hotId === 'lens' && S.scene === 'lamp') {
    if (F.lensClean) return refuse('The lens is already spotless.');
    F.lensClean = true;
    S.inv = S.inv.filter((i) => i !== 'cloth');
    S.selected = null;
    say(S, 'Mara', 'I wipe the great lens in slow, patient circles until it gleams like a second moon. Now the light will carry for miles.');
    return;
  }
  if (itemId === 'matches' && hotId === 'lens' && S.scene === 'lamp') {
    if (F.lampLit) return refuse('The lamp is already burning bright.');
    if (!F.oilFilled) return refuse('The lamp is dry — fill the reservoir with oil first, or the match will only smoke.');
    if (!F.lensClean) return refuse('The lens is still filmed with salt. The flame would burn smoky and weak — clean the lens first.');
    F.lampLit = true;
    S.screen = 'win';
    S.winAt = S.time;
    say(S, 'Mara', 'The match flares — the wick catches — and the great lens wakes, throwing its beam across the black water. The light holds!');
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
