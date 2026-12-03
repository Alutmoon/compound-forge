// Compound Forge — the word list.
//
// Every entry is one real English compound word, split into its two
// parts, with the theme it belongs to. A forge succeeds only when the two
// chosen cards are the two parts of one entry, in either order. Parts
// repeat across entries on purpose: SUN can forge SUNFLOWER, SUNSHINE,
// SUNSET, SUNBEAM and more, so the player must pick the right partner.
//
// Themes: 'nature' (round 1), 'home' (round 2), 'sky' (round 3).
// A compound whose theme matches the round's theme scores double.

export const THEMES = {
  nature: { label: 'Nature', icon: '🌿', blurb: 'Meadows, weather & wild things' },
  home: { label: 'Home & Hearth', icon: '🏠', blurb: 'Rooms, food & everyday things' },
  sky: { label: 'Sky & Sea', icon: '🌊', blurb: 'Stars, storms & salt water' },
};

// [first part, second part, theme]
const RAW = [
  // ---- Nature (round 1) ----
  ['SUN', 'FLOWER', 'nature'], ['RAIN', 'BOW', 'nature'],
  ['BUTTER', 'FLY', 'nature'], ['LADY', 'BUG', 'nature'],
  ['SUN', 'SHINE', 'nature'], ['RAIN', 'FALL', 'nature'],
  ['SNOW', 'FLAKE', 'nature'], ['WILD', 'FLOWER', 'nature'],
  ['BLACK', 'BERRY', 'nature'], ['STRAW', 'BERRY', 'nature'],
  ['BLUE', 'BERRY', 'nature'], ['WATER', 'FALL', 'nature'],
  ['SEA', 'SHELL', 'nature'], ['DRAGON', 'FLY', 'nature'],
  ['FIRE', 'FLY', 'nature'], ['EARTH', 'QUAKE', 'nature'],
  ['THUNDER', 'STORM', 'nature'], ['MOON', 'STONE', 'nature'], ['RIVER', 'BANK', 'nature'],
  ['LAKE', 'SIDE', 'nature'], ['SEA', 'SIDE', 'nature'],
  ['HILL', 'SIDE', 'nature'], ['FOOT', 'PRINT', 'nature'],
  ['WATER', 'MELON', 'nature'], ['PINE', 'APPLE', 'nature'],
  ['GRAPE', 'FRUIT', 'nature'], ['BLACK', 'BIRD', 'nature'],
  ['BLUE', 'BIRD', 'nature'], ['SONG', 'BIRD', 'nature'],
  ['WOOD', 'PECKER', 'nature'], ['HUMMING', 'BIRD', 'nature'],
  ['BULL', 'FROG', 'nature'], ['GRASS', 'HOPPER', 'nature'],
  ['EARTH', 'WORM', 'nature'], ['HONEY', 'BEE', 'nature'],
  ['SNOW', 'MAN', 'nature'], ['RAIN', 'COAT', 'nature'],
  ['WIND', 'MILL', 'nature'], ['CORN', 'FIELD', 'nature'],
  ['CAT', 'FISH', 'nature'], ['JELLY', 'BEAN', 'nature'],
  // ---- Home & Hearth (round 2) ----
  ['BED', 'ROOM', 'home'], ['BATH', 'ROOM', 'home'],
  ['DOOR', 'BELL', 'home'], ['DOOR', 'KNOB', 'home'],
  ['DOOR', 'MAT', 'home'], ['DOOR', 'STEP', 'home'],
  ['DOOR', 'WAY', 'home'], ['WINDOW', 'SILL', 'home'],
  ['BOOK', 'SHELF', 'home'], ['BOOK', 'CASE', 'home'],
  ['BOOK', 'MARK', 'home'], ['BOOK', 'STORE', 'home'],
  ['NOTE', 'BOOK', 'home'], ['BACK', 'PACK', 'home'],
  ['ARM', 'CHAIR', 'home'], ['SUN', 'ROOM', 'home'],
  ['BED', 'TIME', 'home'], ['NIGHT', 'STAND', 'home'],
  ['NIGHT', 'LIGHT', 'home'], ['LAMP', 'SHADE', 'home'],
  ['TABLE', 'CLOTH', 'home'], ['TEA', 'CUP', 'home'],
  ['TEA', 'POT', 'home'], ['COFFEE', 'CUP', 'home'],
  ['MILK', 'SHAKE', 'home'], ['PAN', 'CAKE', 'home'],
  ['CUP', 'CAKE', 'home'], ['CHEESE', 'CAKE', 'home'],
  ['GINGER', 'BREAD', 'home'], ['POP', 'CORN', 'home'],
  ['PEA', 'NUT', 'home'], ['WAL', 'NUT', 'home'],
  ['FOOT', 'BALL', 'home'], ['BASE', 'BALL', 'home'],
  ['BASKET', 'BALL', 'home'], ['HAND', 'BALL', 'home'],
  ['VOLLEY', 'BALL', 'home'], ['SOFT', 'BALL', 'home'],
  ['BATH', 'ROBE', 'home'], ['OVER', 'COAT', 'home'],
  ['SWEAT', 'SHIRT', 'home'], ['HEAD', 'PHONES', 'home'],
  ['EAR', 'PHONES', 'home'], ['SUN', 'GLASSES', 'home'],
  ['EYE', 'GLASSES', 'home'], ['KEY', 'BOARD', 'home'],
  ['MOUSE', 'PAD', 'home'], ['LAP', 'TOP', 'home'],
  ['DESK', 'TOP', 'home'], ['SOFT', 'WARE', 'home'],
  ['HARD', 'WARE', 'home'], ['PASS', 'WORD', 'home'],
  ['USER', 'NAME', 'home'], ['WEB', 'SITE', 'home'],
  ['HOME', 'PAGE', 'home'], ['DOWN', 'LOAD', 'home'],
  ['UP', 'LOAD', 'home'], ['KEY', 'CHAIN', 'home'],
  ['NECK', 'LACE', 'home'], ['BRACE', 'LET', 'home'],
  ['EAR', 'RING', 'home'], ['SHOE', 'LACE', 'home'],
  ['TOOTH', 'BRUSH', 'home'], ['TOOTH', 'PASTE', 'home'],
  ['HAIR', 'BRUSH', 'home'], ['HAIR', 'CUT', 'home'],
  ['SUN', 'SCREEN', 'home'], ['LIP', 'STICK', 'home'],
  ['FINGER', 'TIP', 'home'], ['THUMB', 'NAIL', 'home'],
  ['EYE', 'LASH', 'home'], ['EYE', 'BROW', 'home'],
  ['SUIT', 'CASE', 'home'], ['BRIEF', 'CASE', 'home'],
  ['MAIL', 'BOX', 'home'], ['MAIL', 'MAN', 'home'],
  ['POST', 'CARD', 'home'], ['NEWS', 'PAPER', 'home'],
  ['CROSS', 'WORD', 'home'], ['PLAY', 'GROUND', 'home'],
  ['PLAY', 'HOUSE', 'home'], ['TREE', 'HOUSE', 'home'],
  ['CLUB', 'HOUSE', 'home'], ['BOAT', 'HOUSE', 'home'],
  ['LIGHT', 'HOUSE', 'home'], ['GREEN', 'HOUSE', 'home'],
  ['WARE', 'HOUSE', 'home'], ['STORE', 'HOUSE', 'home'],
  ['COURT', 'HOUSE', 'home'], ['SCHOOL', 'HOUSE', 'home'],
  ['PENT', 'HOUSE', 'home'], ['DOG', 'HOUSE', 'home'],
  ['BIRD', 'HOUSE', 'home'], ['HEN', 'HOUSE', 'home'],
  ['FARM', 'HOUSE', 'home'], ['BATH', 'HOUSE', 'home'],
  ['TEA', 'HOUSE', 'home'], ['COFFEE', 'HOUSE', 'home'],
  ['STEAK', 'HOUSE', 'home'], ['FIRE', 'FIGHTER', 'home'],
  // ---- Sky & Sea (round 3) ----
  ['MOON', 'LIGHT', 'sky'], ['STAR', 'LIGHT', 'sky'],
  ['SUN', 'LIGHT', 'sky'], ['DAY', 'LIGHT', 'sky'],
  ['MOON', 'BEAM', 'sky'], ['SUN', 'BEAM', 'sky'],
  ['STAR', 'FISH', 'sky'], ['JELLY', 'FISH', 'sky'],
  ['SEA', 'HORSE', 'sky'], ['SWORD', 'FISH', 'sky'],
  ['GOLD', 'FISH', 'sky'], ['SILVER', 'FISH', 'sky'],
  ['BLOW', 'FISH', 'sky'], ['SAIL', 'BOAT', 'sky'],
  ['SAIL', 'FISH', 'sky'], ['SPEED', 'BOAT', 'sky'],
  ['MOTOR', 'BOAT', 'sky'], ['HOUSE', 'BOAT', 'sky'],
  ['ROW', 'BOAT', 'sky'], ['STEAM', 'BOAT', 'sky'],
  ['FISH', 'BOWL', 'sky'], ['FISH', 'HOOK', 'sky'],
  ['FISH', 'NET', 'sky'], ['SEA', 'SHORE', 'sky'],
  ['SEA', 'WATER', 'sky'], ['SEA', 'WEED', 'sky'],
  ['SEA', 'GULL', 'sky'], ['SEA', 'LION', 'sky'],
  ['SEA', 'SICK', 'sky'], ['SEA', 'PORT', 'sky'],
  ['AIR', 'PORT', 'sky'], ['AIR', 'PLANE', 'sky'],
  ['AIR', 'SHIP', 'sky'], ['SPACE', 'SHIP', 'sky'],
  ['SPACE', 'CRAFT', 'sky'], ['STAR', 'SHIP', 'sky'],
  ['SKY', 'LINE', 'sky'], ['SKY', 'SCRAPER', 'sky'],
  ['SUN', 'SET', 'sky'], ['SUN', 'RISE', 'sky'],
  ['DAY', 'BREAK', 'sky'], ['MOON', 'RISE', 'sky'],
  ['STAR', 'GAZER', 'sky'], ['RAIN', 'STORM', 'sky'],
  ['SNOW', 'STORM', 'sky'], ['SAND', 'STORM', 'sky'],
  ['DUST', 'STORM', 'sky'], ['THUNDER', 'BOLT', 'sky'],
  ['THUNDER', 'CLAP', 'sky'], ['STAR', 'BURST', 'sky'],
  ['SUN', 'SPOT', 'sky'], ['MOON', 'WALK', 'sky'],
  ['SPACE', 'WALK', 'sky'], ['FIRE', 'BALL', 'sky'],
  ['SNOW', 'BALL', 'sky'], ['MEAT', 'BALL', 'sky'],
  ['EYE', 'BALL', 'sky'], ['GOLF', 'BALL', 'sky'],
  ['PING', 'PONG', 'sky'],
];

export const COMPOUNDS = RAW.map(([a, b, theme]) => ({
  a, b, theme, word: a + b,
}));

// Every part word -> the compounds it can take part in.
export const PART_INDEX = new Map();
for (const c of COMPOUNDS) {
  for (const part of [c.a, c.b]) {
    if (!PART_INDEX.has(part)) PART_INDEX.set(part, []);
    PART_INDEX.get(part).push(c);
  }
}

// Find the compound made of parts x and y (either order), or null.
export function findCompound(x, y) {
  if (x === y) return null;
  const list = PART_INDEX.get(x) || [];
  return list.find((c) => (c.a === x && c.b === y) || (c.a === y && c.b === x)) || null;
}

// All distinct part words, for deck building.
export const ALL_PARTS = [...PART_INDEX.keys()];
