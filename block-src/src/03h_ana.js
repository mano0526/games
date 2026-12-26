// ===== 03h_ana.js : ためしの大穴の地形（dim 3。作業スレッドと共用） =====
// 1階＝1部屋。まんなかは (階×64, 40, 日×64)。日ごとに ちがう部屋（日は 512で ひとまわり）。ならび・形・色は 種と 日と 階だけで決まる
// ※出した後は 変えない（部屋の形が みんなで ずれるため）
const ANA_S = 64, ANA_Y = 40, ANA_R = 15;
const ANA_TH = [['stone_bricks', 'mossy_cobble', 'cobble', 'lantern'], ['sandstone', 'smooth_sandstone', 'chiseled_sandstone', 'lantern'], ['packed_ice', 'snow_block', 'stone_bricks', 'crystal_lamp'], ['yake_bricks', 'obsidian', 'magma', 'chochin'], ['soraishi', 'obsidian', 'stone_bricks', 'crystal_lamp']];
function anaRoom(seed, day, fl) {
  const h = hash2(day * 1021 + 7, fl * 31 + 3, seed ^ 0xA7A0), th = Math.floor((fl - 1) / 2) % ANA_TH.length;
  return { h, th, form: fl % 5 === 0 ? 4 : (h >>> 3) % 5, T: ANA_TH[th].map((k, i) => B[k] !== undefined ? B[k] : B[['stone_bricks', 'cobble', 'stone', 'lantern'][i]]) };
}
class AnaGen {
  constructor(seed) { this.seed = seed | 0; this.dim = 3; this.colH = ANA_Y; this.colB = BIOME.SORA; this.colCold = false; this.top = -1; this.bot = 0; }
  column() { return ANA_Y; }
  genChunk(cx, cz) {
    const blocks = new Uint16Array(CVOL), meta = new Uint8Array(CVOL), biome = new Uint8Array(256).fill(BIOME.SORA), x0 = cx * 16, z0 = cz * 16, BR = B.bedrock; let maxY = 1;
    for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const wx = x0 + x, wz = z0 + z, col = (z << 4) | x, fl = Math.floor((wx + 32) / ANA_S), day = Math.floor((wz + 32) / ANA_S); if (fl < 1 || day < 0) continue;
      const dx = wx - fl * ANA_S, dz = wz - day * ANA_S, a = Math.max(Math.abs(dx), Math.abs(dz)); if (a > ANA_R + 2) continue;
      const M = this._k === fl * 4096 + day ? this._m : (this._k = fl * 4096 + day, this._m = anaRoom(this.seed, day, fl)), T = M.T, r = Math.hypot(dx, dz), n = hash2(wx, wz, this.seed ^ 0x3A1) & 15, put = (y, id, m) => { blocks[(y << 8) | col] = id; if (m) meta[(y << 8) | col] = m; };
      const round = M.form === 0 || M.form === 4, edge = round ? r > ANA_R + 0.4 : M.form === 1 ? a > ANA_R - 2 || Math.min(Math.abs(dx), Math.abs(dz)) > 8 && a > 10 : a > ANA_R - 1, H = round ? 9 - Math.floor(Math.max(0, r - 9) / 2) : 8;
      for (let y = ANA_Y - 2; y <= ANA_Y + 12; y++) put(y, BR); maxY = Math.max(maxY, ANA_Y + 12);
      if (edge) { for (let y = ANA_Y; y <= ANA_Y + 10; y++) put(y, n < 4 ? T[1] : T[0]); continue; }
      put(ANA_Y, n < 3 ? T[1] : (dx + dz) & 1 && r < 6 ? T[2] : T[0]); for (let y = ANA_Y + 1; y <= ANA_Y + H; y++) put(y, 0); put(ANA_Y + H + 1, n < 5 ? T[1] : T[0]);
      const px = Math.abs(dx), pz = Math.abs(dz);
      if ((px === 8 && pz === 8) || (M.form === 2 && ((px === 5 && pz === 0) || (px === 0 && pz === 5)))) for (let y = ANA_Y + 1; y <= ANA_Y + H; y++) put(y, y === ANA_Y + 3 ? T[2] : T[0]);
      if (M.form === 3 && (px === 6 || pz === 6) && px > 1 && pz > 1 && px < 11 && pz < 11) put(ANA_Y + 1, T[2]);   // ひくい かべ
      if (M.th === 3 && M.form !== 4 && px >= 11 && pz >= 11 && r < 18) put(ANA_Y, B.lava);   // やけた階：すみに 溶岩
      if ((px === 8 && pz === 3) || (px === 3 && pz === 8)) put(ANA_Y + H, T[3], T[3] === B.crystal_lamp ? 0 : 1);   // つるした あかり
      if ((px === 12 && pz === 0) || (px === 0 && pz === 12)) put(ANA_Y + 1, B.crystal_lamp);
    }
    return { blocks, meta, biome, maxY: Math.min(CH - 1, maxY + 1), ents: [] };
  }
}
GENS.a3 = AnaGen;
