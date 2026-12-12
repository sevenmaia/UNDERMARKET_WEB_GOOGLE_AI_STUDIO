// High-craft 116x92 pixel-art Monument Sprite ("Monumento aos Construtores de Nova Liberdade")
// Rendered onto an offscreen canvas with crisp #141013 1px outlines, 5-tone cast bronze + verdigris patina,
// sculpted granite/basalt tiered pedestal, flanking braziers, and three pioneer figures (Operário, Engenheira, Soldado).

export function createWorkersMonumentSprite() {
  const W = 116;
  const H = 92;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, width: W, height: H };
  ctx.imageSmoothingEnabled = false;

  const p = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // Palette — Cast Bronze, Verdigris Patina, Sunlit Gold Rim, Chiseled Basalt/Granite
  const INK = '#141013';
  const BRZ_DARK = '#2F2118';
  const BRZ_SHAD = '#4E3725';
  const BRZ_MID = '#7D5836';
  const BRZ_LIGHT = '#B58348';
  const BRZ_SUN = '#ECC174';
  const BRZ_GLEAM = '#FFF2C6';

  const VERD_DARK = '#2B5450';
  const VERD_LIGHT = '#529991';

  const STN_DARK = '#221E2B';
  const STN_SHAD = '#312C3D';
  const STN_MID = '#464057';
  const STN_LIGHT = '#635C78';
  const STN_SUN = '#827A99';

  // Helper to draw a 1px outlined rectangle in 1x sprite space
  const box = (x, y, w, h, fill, topHi = null, botShad = null) => {
    p(x - 1, y - 1, w + 2, h + 2, INK);
    p(x, y, w, h, fill);
    if (topHi) p(x, y, w, 1, topHi);
    if (botShad && h > 1) p(x, y + h - 1, w, 1, botShad);
  };

  // =========================================================================
  // 1. BACKGROUND SCULPTURE: GIANT TUNNEL-BORER SHIELD GEAR & BASALT ROCKS
  // =========================================================================
  const gearCx = 58;
  const gearCy = 39;
  // Outer 1px ink silhouette + cast-bronze cogwheel teeth around upper semicircle
  const toothOffsets = [
    [-21, -3, 4, 5],
    [-19, -11, 5, 5],
    [-14, -17, 5, 5],
    [-7, -21, 5, 5],
    [1, -22, 5, 5],
    [9, -20, 5, 5],
    [15, -15, 5, 5],
    [19, -8, 5, 5],
  ];
  for (const [dx, dy, tw, th] of toothOffsets) {
    box(gearCx + dx, gearCy + dy, tw, th, BRZ_SHAD, BRZ_LIGHT, BRZ_DARK);
  }

  // Stepped circular gear wheel body (radius ~18px)
  for (let dy = -18; dy <= 14; dy++) {
    const rSq = 18 * 18 - dy * dy;
    if (rSq <= 0) continue;
    const halfW = Math.floor(Math.sqrt(rSq));
    p(gearCx - halfW - 1, gearCy + dy, halfW * 2 + 2, 1, INK);
  }
  for (let dy = -17; dy <= 13; dy++) {
    const rSq = 17 * 17 - dy * dy;
    if (rSq <= 0) continue;
    const halfW = Math.floor(Math.sqrt(rSq));
    const rowTone = dy < -10 ? BRZ_MID : dy < 0 ? BRZ_SHAD : BRZ_DARK;
    p(gearCx - halfW, gearCy + dy, halfW * 2, 1, rowTone);
    // Sunlit upper-left bronze rim + verdigris inner oxidation ring
    if (dy < -4) {
      p(gearCx - halfW, gearCy + dy, 2, 1, BRZ_LIGHT);
    }
    const innerSq = 12 * 12 - dy * dy;
    if (innerSq > 0) {
      const inW = Math.floor(Math.sqrt(innerSq));
      p(gearCx - inW, gearCy + dy, inW * 2, 1, dy % 3 === 0 ? VERD_DARK : '#231A16');
    }
  }
  // Gear spokes & riveted hub
  p(gearCx - 1, gearCy - 15, 3, 28, BRZ_SHAD);
  p(gearCx - 14, gearCy - 2, 28, 3, BRZ_SHAD);
  box(gearCx - 5, gearCy - 5, 10, 10, BRZ_MID, BRZ_SUN, BRZ_DARK);
  p(gearCx - 2, gearCy - 2, 4, 4, VERD_LIGHT);

  // Sculpted jagged cavern rock base atop pedestal (rows 46..55)
  box(26, 49, 64, 6, '#3A3238', '#574C54', '#241E24');
  box(34, 46, 48, 5, '#453B42', '#665861', '#2B2429');
  box(46, 44, 24, 5, '#4F444C', '#73646E', '#2F282E');
  // Verdigris streaks on rock base
  p(37, 50, 5, 1, VERD_DARK);
  p(74, 49, 6, 1, VERD_DARK);

  // =========================================================================
  // 2. LEFT PIONEER FIGURE: CHIEF SUBTERRANEAN ENGINEER (Blueprints & Lantern)
  // =========================================================================
  // Boots & coat hem (x = 33..45, y = 41..50)
  box(35, 45, 4, 5, BRZ_DARK, BRZ_SHAD);
  box(40, 45, 4, 5, BRZ_DARK, BRZ_SHAD);
  // Long surveyor trench coat skirt & torso (y = 28..45)
  box(34, 36, 11, 9, BRZ_SHAD, BRZ_MID, BRZ_DARK);
  p(35, 37, 3, 7, BRZ_MID); // sunlit left fold
  p(39, 37, 1, 8, INK); // coat center slit
  box(34, 26, 11, 10, BRZ_MID, BRZ_LIGHT, BRZ_DARK);
  // High collar, cross-chest satchel strap & brass buckle
  p(35, 26, 9, 2, BRZ_SUN);
  p(36, 28, 2, 7, VERD_DARK);
  p(38, 31, 2, 2, BRZ_GLEAM);
  // Left arm cradling rolled city blueprints against chest
  box(41, 28, 6, 5, BRZ_SHAD, BRZ_LIGHT);
  p(42, 27, 6, 3, BRZ_SUN); // rolled blueprint cylinder
  p(43, 27, 4, 1, BRZ_GLEAM);
  p(45, 28, 1, 2, VERD_LIGHT); // blueprint ribbon
  // Right arm extended outward holding the Brass Tunnel Lantern (x = 25..34)
  box(27, 27, 7, 3, BRZ_MID, BRZ_SUN, BRZ_DARK);
  // Hanging Brass Lantern at x = 24..29, y = 30..39 (animated glow overlaid in engine.js!)
  p(26, 29, 2, 2, INK);
  box(24, 31, 6, 8, BRZ_SHAD, BRZ_SUN, BRZ_DARK);
  p(25, 33, 4, 4, '#FFE39E'); // lantern glass core
  p(26, 34, 2, 2, '#FFFFFF');
  // Head, surveyor helmet & brow goggles (x = 35..43, y = 17..25)
  box(36, 19, 7, 7, BRZ_MID, BRZ_LIGHT, BRZ_SHAD);
  p(36, 20, 3, 4, BRZ_SUN); // sunlit cheek/brow
  p(37, 21, 1, 1, INK); // sculpted eye
  // Helmet + goggles
  box(35, 16, 9, 4, BRZ_LIGHT, BRZ_SUN, BRZ_SHAD);
  p(34, 19, 11, 1, INK);
  p(36, 17, 3, 2, VERD_LIGHT); // goggle lens 1
  p(40, 17, 3, 2, VERD_LIGHT); // goggle lens 2

  // =========================================================================
  // 3. RIGHT PIONEER FIGURE: CORPS ENGINEER SOLDIER (Steel Girder & Jackhammer)
  // =========================================================================
  // Boots & reinforced greaves (x = 71..82, y = 44..50)
  box(71, 45, 4, 5, BRZ_DARK, BRZ_SHAD);
  box(77, 45, 4, 5, BRZ_DARK, BRZ_SHAD);
  box(71, 37, 10, 8, BRZ_SHAD, BRZ_MID, BRZ_DARK);
  p(75, 38, 2, 7, INK);
  // Armored pioneer coat & shoulder plates (y = 25..37)
  box(70, 25, 12, 12, BRZ_SHAD, BRZ_LIGHT, BRZ_DARK);
  box(69, 25, 4, 4, BRZ_MID, BRZ_SUN); // left pauldron
  box(79, 25, 4, 4, BRZ_MID, BRZ_LIGHT); // right pauldron
  p(72, 28, 8, 2, VERD_DARK); // chest rig
  p(75, 28, 2, 2, BRZ_SUN); // buckle
  // Head & tactical pioneer helmet with visor (y = 16..24)
  box(72, 18, 7, 7, BRZ_MID, BRZ_LIGHT, BRZ_DARK);
  p(73, 19, 2, 4, BRZ_LIGHT);
  p(77, 20, 1, 1, INK);
  box(71, 15, 9, 4, BRZ_MID, BRZ_SUN, BRZ_DARK);
  p(71, 18, 10, 1, BRZ_GLEAM);
  // Vertical Heavy Rock-Drill / Structural Steel I-Beam planted on right (x = 83..88, y = 13..50)
  box(84, 13, 4, 37, '#4B5262', '#8C96AB', '#272B36');
  p(85, 14, 1, 35, '#B8C2D6'); // steel highlight
  box(82, 12, 8, 3, BRZ_LIGHT, BRZ_SUN, BRZ_DARK); // beam cap
  box(81, 29, 5, 3, BRZ_MID, BRZ_LIGHT); // soldier's gripping gauntlet

  // =========================================================================
  // 4. CENTER HEROIC FIGURE: MASTER TUNNEL DRILLER (Carvalho Legacy — Pickaxe Aloft!)
  // =========================================================================
  // Wide heroic stance boots & heavy work pants (x = 50..65, y = 34..46)
  box(50, 41, 5, 5, BRZ_DARK, BRZ_MID);
  box(60, 41, 5, 5, BRZ_DARK, BRZ_MID);
  box(51, 33, 5, 8, BRZ_SHAD, BRZ_MID, BRZ_DARK);
  box(59, 33, 5, 8, BRZ_SHAD, BRZ_MID, BRZ_DARK);
  p(52, 34, 2, 6, BRZ_LIGHT);
  // Riveted tool belt
  box(50, 31, 15, 3, BRZ_DARK, BRZ_SUN);
  p(56, 31, 3, 3, BRZ_GLEAM);

  // Muscular torso with foundry apron & rolled sleeves (x = 49..66, y = 19..31)
  box(50, 19, 15, 12, BRZ_MID, BRZ_SUN, BRZ_DARK);
  p(51, 20, 5, 10, BRZ_LIGHT); // strong sunlit chest highlight
  p(53, 22, 9, 9, BRZ_SHAD); // heavy bib apron
  p(54, 23, 3, 7, BRZ_MID);
  p(54, 20, 1, 3, BRZ_SUN); // apron strap L
  p(60, 20, 1, 3, BRZ_SUN); // apron strap R

  // Right arm gripping heavy rock-valve / wrench resting on gear
  box(64, 21, 4, 9, BRZ_SHAD, BRZ_LIGHT, BRZ_DARK);
  p(65, 30, 3, 6, '#8C96AB');

  // Left muscular arm raised straight up holding the Giant Pioneer Pickaxe / Rock-Borer aloft!
  box(47, 10, 4, 12, BRZ_LIGHT, BRZ_SUN, BRZ_SHAD);
  p(48, 11, 2, 9, BRZ_SUN);

  // Heroic Pickaxe / Pneumatic Rock-Hammer held high at y = 3..9 (catches full golden sunbeam!)
  // Wooden/bronze shaft
  box(48, 3, 3, 18, BRZ_MID, BRZ_GLEAM, BRZ_DARK);
  // Swept double-pointed rock-pick & sledge head (x = 37..62, y = 4..8)
  box(38, 4, 23, 4, BRZ_LIGHT, BRZ_GLEAM, BRZ_SHAD);
  p(35, 5, 4, 3, INK);
  p(36, 6, 3, 1, BRZ_GLEAM); // sharp left pick point
  p(59, 5, 5, 3, INK);
  p(60, 5, 3, 2, BRZ_SUN); // heavy right hammer face
  p(47, 3, 5, 6, BRZ_SUN); // central collar boss
  p(48, 4, 3, 2, BRZ_GLEAM);

  // Bearded Pioneer Head & Miner's Hard-Hat with Headlamp (x = 53..62, y = 9..19)
  box(53, 11, 9, 8, BRZ_MID, BRZ_SUN, BRZ_DARK);
  p(54, 12, 4, 4, BRZ_SUN); // sunlit forehead & cheekbone
  p(55, 13, 1, 1, INK); // left eye
  p(59, 13, 1, 1, INK); // right eye
  // Sculpted full pioneer beard (Grandfather Carvalho!)
  p(53, 16, 9, 3, BRZ_SHAD);
  p(54, 16, 4, 2, BRZ_MID);
  p(55, 19, 5, 1, BRZ_DARK);
  // Miner's hard-hat + gleaming brass headlamp
  box(52, 8, 11, 3, BRZ_LIGHT, BRZ_GLEAM, BRZ_SHAD);
  p(51, 11, 13, 1, INK);
  p(52, 10, 11, 1, BRZ_SUN);
  box(56, 7, 3, 3, BRZ_GLEAM, '#FFFFFF', BRZ_LIGHT); // headlamp boss

  // =========================================================================
  // 5. ARCHITECTURAL GRANITE PEDESTAL, BRAZIERS, BRONZE PLAQUE & 3 STEPS
  // =========================================================================
  // Twin Cast-Bronze Corner Brazier Urns (x = 15..23, x = 93..101, y = 48..55)
  box(15, 49, 8, 4, BRZ_MID, BRZ_SUN, BRZ_DARK);
  p(17, 53, 4, 3, BRZ_DARK);
  box(93, 49, 8, 4, BRZ_MID, BRZ_SUN, BRZ_DARK);
  p(95, 53, 4, 3, BRZ_DARK);

  // Upper Molded Granite Cornice (x = 12..104, y = 55..59)
  box(12, 55, 92, 4, STN_MID, STN_SUN, STN_DARK);
  p(13, 56, 90, 1, STN_LIGHT);
  // Carved architectural dentils under cornice overhang
  for (let dx = 15; dx < 101; dx += 4) {
    p(dx, 59, 2, 2, STN_DARK);
    p(dx + 2, 59, 2, 1, INK);
  }

  // Main Ashlar Granite Plinth Body (x = 15..101, y = 60..81)
  box(15, 60, 86, 21, STN_SHAD, STN_MID, STN_DARK);
  // Subtle masonry stone joints on plinth
  p(16, 67, 84, 1, STN_DARK);
  p(16, 74, 84, 1, STN_DARK);
  // Left & Right Fluted Stone Pilasters
  box(16, 60, 8, 21, STN_MID, STN_LIGHT, STN_DARK);
  p(18, 62, 1, 17, STN_DARK);
  p(21, 62, 1, 17, STN_DARK);
  p(17, 61, 1, 18, STN_SUN);

  box(92, 60, 8, 21, STN_MID, STN_LIGHT, STN_DARK);
  p(94, 62, 1, 17, STN_DARK);
  p(97, 62, 1, 17, STN_DARK);
  p(93, 61, 1, 18, STN_LIGHT);

  // Ornate Cast-Bronze Dedication Plaque ("AOS CONSTRUTORES DE NOVA LIBERDADE")
  box(28, 63, 60, 15, BRZ_SHAD, BRZ_GLEAM, BRZ_DARK);
  p(29, 64, 58, 13, BRZ_MID);
  p(30, 65, 56, 11, '#3B2818'); // recessed dark bronze tablet field
  // 4 corner brass bolts
  p(30, 65, 2, 2, BRZ_GLEAM);
  p(84, 65, 2, 2, BRZ_GLEAM);
  p(30, 74, 2, 2, BRZ_SUN);
  p(84, 74, 2, 2, BRZ_SUN);
  // Chiseled golden-bronze epigraphy lines
  p(38, 67, 40, 2, BRZ_GLEAM); // Title line
  for (let tx = 34; tx <= 78; tx += 6) {
    p(tx, 71, 4, 1, BRZ_SUN);
    p(tx + 1, 73, 3, 1, BRZ_LIGHT);
  }

  // Crown Gear Crest Medallion centered above plaque (x = 53..63, y = 58..65)
  box(53, 58, 10, 7, BRZ_LIGHT, BRZ_GLEAM, BRZ_DARK);
  p(55, 60, 6, 3, VERD_LIGHT);
  p(57, 60, 2, 3, BRZ_GLEAM);

  // 3-Tier Stepped Granite Staircase (y = 81..91)
  // Step 3 (top step)
  box(10, 81, 96, 3, STN_MID, STN_SUN, STN_DARK);
  // Step 2 (middle step)
  box(6, 84, 104, 4, STN_MID, STN_SUN, STN_DARK);
  // Step 1 (wide plaza base step)
  box(2, 88, 112, 3, STN_SHAD, STN_LIGHT, INK);
  // Vertical stone slab joints across steps
  for (let sx = 18; sx <= 98; sx += 16) {
    p(sx, 82, 1, 2, STN_DARK);
    p(sx + 6, 85, 1, 3, STN_DARK);
    p(sx - 4, 89, 1, 2, STN_DARK);
  }

  // Memorial Floral Wreaths & Citizen Offerings on the Steps
  // Left floral tribute + white/red/amber blossoms + votive candle wax
  p(17, 78, 15, 3, INK);
  p(18, 79, 13, 2, '#3F6212');
  p(20, 78, 9, 2, '#65A30D');
  p(19, 78, 2, 2, '#F05D4E');
  p(23, 77, 2, 2, '#FEF08A');
  p(27, 78, 2, 2, '#F59E0B');
  p(14, 78, 2, 3, '#F5E9CE'); // left candle stick

  // Right floral tribute + votive candle wax
  p(84, 78, 15, 3, INK);
  p(85, 79, 13, 2, '#3F6212');
  p(87, 78, 9, 2, '#65A30D');
  p(88, 77, 2, 2, '#F05D4E');
  p(92, 78, 2, 2, '#FEF08A');
  p(95, 78, 2, 2, '#38BDF8');
  p(100, 78, 2, 3, '#F5E9CE'); // right candle stick

  // Flanking Wrought-Iron Bollards on Outer Edges (x = 2..5 and x = 111..114)
  box(2, 75, 3, 13, '#2D2A38', '#565069', INK);
  box(1, 73, 5, 2, BRZ_LIGHT, BRZ_GLEAM);
  box(111, 75, 3, 13, '#2D2A38', '#565069', INK);
  box(110, 73, 5, 2, BRZ_LIGHT, BRZ_GLEAM);

  return { canvas, width: W, height: H };
}
