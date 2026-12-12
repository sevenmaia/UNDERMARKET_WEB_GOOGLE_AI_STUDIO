// Mature-proportioned (non-chibi) 24x44 chunky pixel-art character sprite sheet.
// Muted earthy palette, thick #141013 outlines, consistent pixel scale, zero anti-aliasing.

const PALETTE = {
  '.': null,
  'K': '#141013', // Dark outline
  'H': '#382119', // Tousled brown hair base
  'h': '#523225', // Hair highlight
  'd': '#24140f', // Hair shadow
  'S': '#eda067', // Muted warm skin
  's': '#c97b49', // Skin shadow
  'R': '#9e2a35', // Crimson scarf
  'r': '#6e1924', // Scarf shadow
  'J': '#695338', // Muted olive-brown jacket
  'j': '#856b49', // Jacket highlight
  'k': '#473623', // Jacket shadow
  'O': '#e07224', // Muted orange shoulder patch
  'o': '#f29544', // Patch highlight
  'L': '#804522', // Leather strap & satchel
  'l': '#542c14', // Satchel shadow
  'G': '#d99e32', // Brass buckle
  'T': '#2a3442', // Dark slate cargo pants & shirt
  't': '#1c232e', // Back leg / shadow slate
  'c': '#3e4d61', // Cargo pocket highlight
  'B': '#523022', // Work boots
  'b': '#361e15', // Boot sole/shadow
  'W': '#38bdf8', // Sweat pixel (tired)
};

// Mature head + tousled hair in Gustavo Viselner style (Image 1):
// Clean oval silhouette, tousled volume, and the iconic 2-pixel minimalist dot eyes with high readability.
const HEAD_NORMAL = [
  '.........KKKK...........',
  '.......KKHHHhKKK........',
  '......KHhHHHHdHHK.......',
  '.....KHHhHHdHHhHHK......',
  '....KKHdHHKHHdHHKK......',
  '.....KKHdHKKKKHHK.......',
  '......KHHSSSSSSK........',
  '.....KKHSSKSKSKK........',
  '......KHKsSSSSSK........',
  '.......KKsSSsSK.........',
  '........KKKKKK..........',
];

const HEAD_TIRED = [
  '........................',
  '.........KKKK...........',
  '.......KKHHHhKKK........',
  '......KHhHHHHdHHK.......',
  '.....KHHhHHdHHhHHK......',
  '....KKHdHHKHHdHHKK......',
  '.....KKHdHKKKKHHK.......',
  '......KHHsSSsSKK........',
  '.....KKHSSKKKSKK........',
  '......KHKsSSSSSK........',
  '.......KKKKKKKK.........',
];

// Scarf + Jacket + Orange Patch + Crossbody Strap + Satchel (16 rows, width 24)
const TORSO_IDLE = [
  '.......KKRRRRRKK........',
  '......KRRRRrRRRRK.......',
  '.....KJJKKrRRRKKJK......',
  '....KJjJJKKRRKKJTLK.....',
  '...KJjOOJKJJJJKLTLJK....',
  '...KJOOoJKJJKjKGTJJK....',
  '...KJJOOJKJJKLKJTJJK....',
  '...KJJJJJKJjKLKJTJJK....',
  '...KJJkJJKJKLKJJTJJK....',
  '...KJJJJJKJKKJJKTJKK....',
  '...KJJJJJKJKKJJKTJKK....',
  '..KLLJSSKKLKKJJKTSSK....',
  '.KLLGLLSKKTTTTKKSSKK....',
  '.KLLLLlKTTTTTTTTKK......',
  '..KKKKKKTTTTTTTTK.......',
  '.......KTTTTTTTTK.......',
];

const TORSO_STRIDE_A = [
  '......KKKRRRRRKK........',
  '.....KRRRRRrRRRRK.......',
  '.....KJJKKrRRRKKJK......',
  '....KJjJJKKRRKKJTLK.....',
  '...KJjOOJKJJJJKLTLJK....',
  '...KJOOoJKJJKjKGTJJK....',
  '...KJJOOJKJJKLKJTJJK....',
  '....KJJJJKJjKLKJTJJK....',
  '....KJJkJKJKLKJJTJJK....',
  '.....KJJJKJKKJJKTJJKK...',
  '....KLLJJKJKKJJKJTSSK...',
  '...KLLGLLSSKKTTKKSSKK...',
  '...KLLLLlSKKTTTTKKK.....',
  '....KKKKKKTTTTTTTTK.....',
  '.......KTTTTTTTTK.......',
  '.......KTTTTTTTTK.......',
];

const TORSO_STRIDE_B = [
  '......KKKRRRRRKK........',
  '.....KRRRRRrRRRRK.......',
  '.....KJJKKrRRRKKJK......',
  '....KJjJJKKRRKKJTLK.....',
  '....KJjOOJKJJJKLTLJK....',
  '....KJOOoJKJKjKGTJJK....',
  '.....KJJOOJKKLKJTJJK....',
  '.....KJJJJJKKLKJTJJK....',
  '....KJJkJJJKJKLKJTJK....',
  '...KJJJJJKKJKKJJKTTK....',
  '..KLLJSSKKLKKJJKTJKK....',
  '.KLLGLLSKKTTTTKKSSK.....',
  '.KLLLLlKTTTTTTTTKK......',
  '..KKKKKKTTTTTTTTK.......',
  '.......KTTTTTTTTK.......',
  '.......KTTTTTTTTK.......',
];

// Sleek mature-length legs & work boots (17 rows, width 24, rows 27..43)
const LEGS_IDLE = [
  '.......KtttKKTTTK.......',
  '......KctttKKTTTK.......',
  '......KctttKKTTTK.......',
  '......KctttK.KTTTK......',
  '......KttttK.KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KBBBKK..KBBBKK.....',
  '....KBBBBBK..KBBBBBK....',
  '....KbBBBbKK.KbBBBbKK...',
  '....KbbbbbbK.KbbbbbbK...',
  '....KKKKKKKK.KKKKKKKK...',
];

const LEGS_WALK_0 = [
  '.......KtttKKTTTK.......',
  '......KctttKKTTTTK......',
  '......KctttK.KTTTK......',
  '.....KctttK...KTTTK.....',
  '.....KttttK...KTTTK.....',
  '....KttttK.....KTTTK....',
  '....KttttK.....KTTTK....',
  '...KttttK......KTTTK....',
  '...KttttK.......KTTTK...',
  '..KttttK........KTTTK...',
  '..KttttK........KTTTK...',
  '..KttttK........KTTTK...',
  '..KBBBKK........KBBBKK..',
  '.KBBBBBK.......KBBBBBK..',
  '.KbBBBbKK......KbBBBbKK.',
  '.KbbbbbbK......KbbbbbbK.',
  '.KKKKKKKK......KKKKKKKK.',
];

const LEGS_WALK_1 = [
  '.......KtttKTTTK........',
  '.......KctttTTTK........',
  '.......KctttTTTK........',
  '........KtttTTTK........',
  '........KtttTTTK........',
  '........KtttTTTK........',
  '........KttKTTTK........',
  '........KttKTTTK........',
  '........KBBBTTTK........',
  '.......KBBBBKTTK........',
  '.......KbBBbKTTTK.......',
  '.......KKKKKKTTTK.......',
  '............KBBBKK......',
  '...........KBBBBBK......',
  '...........KbBBBbKK.....',
  '...........KbbbbbbK.....',
  '...........KKKKKKKK.....',
];

const LEGS_WALK_2 = [
  '.......KTTTKKtttK.......',
  '......KTTTTKKctttK......',
  '......KTTTK.KctttK......',
  '.....KTTTK...KctttK.....',
  '.....KTTTK...KttttK.....',
  '....KTTTK.....KttttK....',
  '....KTTTK.....KttttK....',
  '...KTTTK......KttttK....',
  '...KTTTK.......KttttK...',
  '..KTTTK........KttttK...',
  '..KTTTK........KttttK...',
  '..KTTTK........KttttK...',
  '..KBBBKK.......KBBBKK...',
  '.KBBBBBK......KBBBBBK...',
  '.KbBBBbKK.....KbBBBbKK..',
  '.KbbbbbbK.....KbbbbbbK..',
  '.KKKKKKKK.....KKKKKKKK..',
];

const LEGS_WALK_3 = [
  '.......KTTTKtttK........',
  '.......KTTTKctttK.......',
  '.......KTTTKctttK.......',
  '.......KTTTKtttK........',
  '.......KTTTKtttK........',
  '.......KTTTKtttK........',
  '.......KTTTKttK.........',
  '.......KTTTKttK.........',
  '.......KTTTKBBBKK.......',
  '.......KTTKBBBBBK.......',
  '.......KTTKbBBBbK.......',
  '.......KTTKKKKKK........',
  '......KBBBKK............',
  '.....KBBBBBK............',
  '.....KbBBBbKK...........',
  '.....KbbbbbbK...........',
  '.....KKKKKKKK...........',
];

const LEGS_RUN_0 = [
  '......KtttKKTTTTK.......',
  '.....KctttK.KTTTTK......',
  '.....KctttK..KTTTK......',
  '....KctttK....KTTTK.....',
  '...KttttK......KTTTK....',
  '...KttttK......KTTTK....',
  '..KttttK........KTTTK...',
  '..KttttK........KTTTK...',
  '.KBBBKK.........KTTTK...',
  'KBBBBBK.........KTTTK...',
  'KbBBBbKK........KTTTK...',
  'KbbbbbbK........KTTTK...',
  'KKKKKKKK........KBBBKK..',
  '...............KBBBBBK..',
  '...............KbBBBbKK.',
  '...............KbbbbbbK.',
  '...............KKKKKKKK.',
];

const LEGS_RUN_1 = [
  '.......KtttKKTTTK.......',
  '......KctttK.KTTTK......',
  '......KctttK.KTTTK......',
  '......KttttK.KTTTK......',
  '......KttttK.KTTTK......',
  '.....KttttK..KTTTK......',
  '.....KBBBKK..KTTTK......',
  '....KBBBBBK..KTTTK......',
  '....KbBBBbK..KTTTK......',
  '....KKKKKK...KTTTK......',
  '.............KTTTK......',
  '.............KTTTK......',
  '.............KBBBKK.....',
  '............KBBBBBK.....',
  '............KbBBBbKK....',
  '............KbbbbbbK....',
  '............KKKKKKKK....',
];

const LEGS_RUN_2 = [
  '......KTTTKKtttK........',
  '.....KTTTK.KctttK.......',
  '.....KTTTK..KctttK......',
  '....KTTTK....KctttK.....',
  '...KTTTK......KttttK....',
  '...KTTTK......KttttK....',
  '..KTTTK........KttttK...',
  '..KTTTK........KttttK...',
  '.KBBBKK........KttttK...',
  'KBBBBBK........KttttK...',
  'KbBBBbKK.......KttttK...',
  'KbbbbbbK.......KttttK...',
  'KKKKKKKK.......KBBBKK...',
  '..............KBBBBBK...',
  '..............KbBBBbKK..',
  '..............KbbbbbbK..',
  '..............KKKKKKKK..',
];

const LEGS_RUN_3 = [
  '.......KTTTKtttK........',
  '.......KTTTKctttK.......',
  '.......KTTTKctttK.......',
  '.......KTTTKtttK........',
  '.......KTTTKtttK........',
  '.......KTTTKtttK........',
  '.......KTTTKBBBKK.......',
  '.......KTTKBBBBBK.......',
  '.......KTTKbBBBbK.......',
  '.......KTTKKKKKK........',
  '.......KTTK.............',
  '.......KTTK.............',
  '......KBBBKK............',
  '.....KBBBBBK............',
  '.....KbBBBbKK...........',
  '.....KbbbbbbK...........',
  '.....KKKKKKKK...........',
];

function renderFrameCanvas(headGrid, torsoGrid, legsGrid, opts = {}) {
  const w = 24;
  const h = 44;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return c;

  const headBob = opts.headBob || 0;
  const torsoBob = opts.torsoBob || 0;
  const sweat = Boolean(opts.sweat);

  const drawGrid = (grid, startY) => {
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let col = 0; col < row.length; col++) {
        const color = PALETTE[row[col]];
        if (!color) continue;
        g.fillStyle = color;
        g.fillRect(col, startY + r, 1, 1);
      }
    }
  };

  drawGrid(legsGrid, 27);
  drawGrid(torsoGrid, 11 + torsoBob);
  drawGrid(headGrid, 0 + headBob);

  if (sweat) {
    g.fillStyle = PALETTE.W;
    g.fillRect(7, 7 + headBob, 1, 2);
  }

  return c;
}

export function createPlayerSpriteSheet() {
  return {
    width: 24,
    height: 44,
    idle: [
      renderFrameCanvas(HEAD_NORMAL, TORSO_IDLE, LEGS_IDLE, { headBob: 0, torsoBob: 0 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_IDLE, LEGS_IDLE, { headBob: 1, torsoBob: 1 }),
    ],
    walk: [
      renderFrameCanvas(HEAD_NORMAL, TORSO_STRIDE_A, LEGS_WALK_0, { headBob: 1, torsoBob: 1 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_IDLE, LEGS_WALK_1, { headBob: 0, torsoBob: 0 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_STRIDE_B, LEGS_WALK_2, { headBob: 1, torsoBob: 1 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_IDLE, LEGS_WALK_3, { headBob: 0, torsoBob: 0 }),
    ],
    run: [
      renderFrameCanvas(HEAD_NORMAL, TORSO_STRIDE_A, LEGS_RUN_0, { headBob: 1, torsoBob: 1 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_IDLE, LEGS_RUN_1, { headBob: 0, torsoBob: 0 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_STRIDE_B, LEGS_RUN_2, { headBob: 1, torsoBob: 1 }),
      renderFrameCanvas(HEAD_NORMAL, TORSO_IDLE, LEGS_RUN_3, { headBob: 0, torsoBob: 0 }),
    ],
    tired: [
      renderFrameCanvas(HEAD_TIRED, TORSO_IDLE, LEGS_IDLE, { headBob: 1, torsoBob: 1, sweat: true }),
      renderFrameCanvas(HEAD_TIRED, TORSO_IDLE, LEGS_IDLE, { headBob: 2, torsoBob: 2, sweat: false }),
    ],
  };
}
