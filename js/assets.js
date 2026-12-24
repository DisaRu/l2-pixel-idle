export const ASSET_MANIFEST = {
  tile_talking_island: 'assets/tiles/talking_island.png',
  tile_gludio: 'assets/tiles/gludio.png',
  tile_cruma: 'assets/tiles/cruma.png',
  tile_dragon_valley: 'assets/tiles/dragon_valley.png',

  hero_idle: 'assets/hero/idle.png',
  hero_run: 'assets/hero/run.png',
  hero_attack: 'assets/hero/attack.png',
  hero_cast: 'assets/hero/cast.png',
  hero_sit: 'assets/hero/sit.png',

  mob_keltir: 'assets/mobs/keltir.png',
  mob_wolf: 'assets/mobs/wolf.png',
  mob_orc: 'assets/mobs/orc.png',
  mob_skeleton: 'assets/mobs/skeleton.png',
  mob_golem: 'assets/mobs/golem.png',
  mob_karik: 'assets/mobs/karik.png',

  vfx_arrow: 'assets/vfx/arrow.png',
  vfx_wind_strike: 'assets/vfx/wind_strike.png',
  vfx_fireball: 'assets/vfx/fireball.png',
  vfx_slash: 'assets/vfx/slash.png',
  vfx_soulshot: 'assets/vfx/soulshot.png',
  vfx_spiritshot: 'assets/vfx/spiritshot.png',
  vfx_heal: 'assets/vfx/heal.png',
  vfx_loot_bag: 'assets/vfx/loot_bag.png',
  vfx_adena: 'assets/vfx/adena.png',

  skill_power_strike: 'assets/skills/power_strike.png',
  skill_wind_strike: 'assets/skills/wind_strike.png',
  skill_heal: 'assets/skills/heal.png',
  skill_might: 'assets/skills/might.png',

  item_sword_ng: 'assets/items/sword_ng.png',
  item_bow_ng: 'assets/items/bow_ng.png',
  item_staff_ng: 'assets/items/staff_ng.png',
  item_sword_d: 'assets/items/sword_d.png',
  item_armor_ng: 'assets/items/armor_ng.png',
  item_armor_d: 'assets/items/armor_d.png',
  item_res_stem: 'assets/items/res_stem.png',
  item_res_iron: 'assets/items/res_iron.png',
  item_res_coal: 'assets/items/res_coal.png',
  item_res_steel: 'assets/items/res_steel.png',
  item_key_sword_d: 'assets/items/key_sword_d.png',
  item_rec_sword_d: 'assets/items/rec_sword_d.png',
  item_rec_steel: 'assets/items/rec_steel.png',
  item_ewd: 'assets/items/ewd.png',
  item_ead: 'assets/items/ead.png',
  item_cryst_d: 'assets/items/cryst_d.png',
  item_ss_ng: 'assets/items/ss_ng.png',
  item_sps_ng: 'assets/items/sps_ng.png'
};

const loadedImages = new Map();
const fallbackDataUrls = new Map();

// 16x16 пиксель-арт шаблоны для иконок и спрайтов
const SPRITE_MAPS = {
  sword_ng: {
    pal: { O: '#10141d', S: '#9aa7b8', L: '#e2ecff', G: '#c99738', H: '#6e4722' },
    grid: [
      '..............OO',
      '.............OLO',
      '............OLLO',
      '...........OLLA.',
      '..........OLLSO.',
      '.........OLLSO..',
      '........OLLSO...',
      '.......OLLSO....',
      '......OLLSO.....',
      '...OO.LLSO......',
      '..OGGOSSO.......',
      '...OOGGO........',
      '..OHHOOG........',
      '.OHHO..O........',
      'OGGO............',
      'OOO.............'
    ]
  },
  sword_d: {
    pal: { O: '#0b1524', S: '#38bdf8', L: '#e0f2fe', G: '#fbbf24', H: '#7c2d12', C: '#0284c7' },
    grid: [
      '.............OOO',
      '............OLLO',
      '...........OLLLO',
      '..........OLLCSO',
      '.........OLLCSO.',
      '........OLLCSO..',
      '.......OLLCSO...',
      '......OLLCSO....',
      '.....OLLCSO.....',
      '..OO.LLCSO......',
      '.OGGOCSSO.......',
      '..OOGGGO........',
      '.OHHOOGG........',
      'OHHO..OO........',
      'OGGO............',
      'OOO.............'
    ]
  },
  bow_ng: {
    pal: { O: '#140f0a', W: '#9c6631', L: '#d49a5a', S: '#cbd5e1', G: '#eab308' },
    grid: [
      '....OOO.........',
      '...OWWLO........',
      '..OWLO..O.......',
      '.OWLO....O......',
      '.OWO......O.....',
      'OWO.......SO....',
      'OGO.......SO....',
      'OGO.......SO....',
      'OGO.......SO....',
      'OWO.......SO....',
      '.OWO......O.....',
      '.OWLO....O......',
      '..OWLO..O.......',
      '...OWWLO........',
      '....OOO.........',
      '................'
    ]
  },
  staff_ng: {
    pal: { O: '#120f1c', W: '#7c4d25', L: '#b37944', C: '#38bdf8', G: '#fef08a' },
    grid: [
      '...........OOOO.',
      '..........OCGGO.',
      '..........OCGCO.',
      '..........OCCC0.',
      '.........O.OOO..',
      '........OLO.....',
      '.......OWLO.....',
      '......OWLO......',
      '.....OWLO.......',
      '....OWLO........',
      '...OWLO.........',
      '..OWLO..........',
      '.OWLO...........',
      'OWLO............',
      'OOO.............',
      '................'
    ]
  },
  armor_ng: {
    pal: { O: '#12100e', M: '#78553a', L: '#a87c56', G: '#d4a359', D: '#4a3321' },
    grid: [
      '..OOOO....OOOO..',
      '.OLLLLOOOOLLLLO.',
      'OLLMMLLLLLLMMLLO',
      'OLMMDDDDDDDDMMLO',
      'OOMMGGGGGGGGMMOO',
      '.OMMDDDDDDDDMMO.',
      '.OMMLLLLLLLLMMO.',
      '.OMMDDDDDDDDMMO.',
      '.OMMLLLLLLLLMMO.',
      '..OMDDDDDDDDMO..',
      '..OMGGGGGGGGMO..',
      '..OMMDDDDDDMMO..',
      '...OMMDDDDMMO...',
      '....OOOOOOOO....',
      '................',
      '................'
    ]
  },
  armor_d: {
    pal: { O: '#0a1220', M: '#3b6ea5', L: '#7dd3fc', G: '#fbbf24', D: '#1e3a5f' },
    grid: [
      '.OOOOO....OOOOO.',
      'OLLLLLOOOLLLLLO.',
      'OLLMMLLLLLLMMLLO',
      'OLMMGGGGGGGGMMLO',
      'OOMMDDDDDDDDMMOO',
      '.OMMLLLLLLLLMMO.',
      '.OMMGGGGGGGGMMO.',
      '.OMMDDDDDDDDMMO.',
      '.OMMLLLLLLLLMMO.',
      '..OMGGGGGGGGMO..',
      '..OMDDDDDDDDMO..',
      '..OMMLLLLLLMMO..',
      '...OMMGGGGMMO...',
      '....OOOOOOOO....',
      '................',
      '................'
    ]
  },
  res_stem: {
    pal: { O: '#0d1f12', G: '#22c55e', L: '#86efac', D: '#15803d' },
    grid: [
      '.........OOO....',
      '........OLLGO...',
      '.......OLLGDO...',
      '......O.OGDO....',
      '.....O.O.OO.....',
      '....O.O.........',
      '...O.O..OOO.....',
      '..O.O..OLLGO....',
      '.O.O..OLLGDO....',
      '.OO....OGDO.....',
      '.O......OO......',
      'OO..............',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  res_iron: {
    pal: { O: '#111318', M: '#64748b', L: '#cbd5e1', D: '#334155', B: '#94a3b8' },
    grid: [
      '................',
      '.....OOOOOO.....',
      '....OLLLLMMO....',
      '...OLLLMMMMMO...',
      '..OLLMMDDDDMMO..',
      '.OLLMMDDDDDDMMO.',
      '.OLMMDDDDDDDDMO.',
      'OLLMMDDDDDDDDMMO',
      'OLMMDDDDDDDDDDMO',
      'OOMMDDDDDDDDMMOO',
      '.OOMMMMMMMMMMOO.',
      '..OOOOOOOOOOOO..',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  res_coal: {
    pal: { O: '#090a0f', M: '#27272a', L: '#52525b', D: '#18181b' },
    grid: [
      '................',
      '....OOOOOOO.....',
      '...OLLLMMMMO....',
      '..OLLMMMMMMMO...',
      '.OLLMMDDDDDMMO..',
      '.OLMMDDDDDDDMO..',
      'OLMMDDDDDDDDDMO.',
      'OLMMDDDDDDDDDMO.',
      'OOMMDDDDDDDMMOO.',
      '.OOMMMMMMMMMOO..',
      '..OOOOOOOOOOO...',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  res_steel: {
    pal: { O: '#0f172a', L: '#f1f5f9', M: '#94a3b8', D: '#475569' },
    grid: [
      '................',
      '......OOOOOO....',
      '....OOLLLLLLOO..',
      '..OOLLLLLLLLMMO.',
      '.OLLLLMMMMMMMDMO',
      '.OLMMMMMMMMDDDMO',
      '.OLMMMMMMMDDDDMO',
      '.OLMMMMMMDDDDMO.',
      '.OOMMMMMDDDDMO..',
      '..OOMMMDDDDMO...',
      '...OOMDDDDMO....',
      '....OOOOOOO.....',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  key_sword_d: {
    pal: { O: '#0b1524', S: '#38bdf8', L: '#e0f2fe', G: '#fbbf24' },
    grid: [
      '................',
      '..........OOO...',
      '.........OLLO...',
      '........OLLSO...',
      '.......OLLSO....',
      '......OLLSO.....',
      '.....OLLSO......',
      '....O.OOO.......',
      '................',
      '.....OO.........',
      '....OGGO........',
      '...OOGGO........',
      '....OOO.........',
      '................',
      '................',
      '................'
    ]
  },
  scroll: {
    pal: { O: '#1c130a', P: '#fef3c7', L: '#fde68a', D: '#d97706', R: '#ef4444', B: '#38bdf8' },
    grid: [
      '...OOOOOOOOOO...',
      '..OLLLLLLLLLLO..',
      '..OPPPPPPPPPPO..',
      '...OPPPPPPPPO...',
      '...OPRRRRRPPO...',
      '...OPPPPPPPPO...',
      '...OPRRRRRPPO...',
      '...OPPPPPPPPO...',
      '...OPBBBBBPPO...',
      '...OPPPPPPPPO...',
      '..OLLLLLLLLLLO..',
      '..ODDDDDDDDDDO..',
      '...OOOOOOOOOO...',
      '................',
      '................',
      '................'
    ]
  },
  cryst_d: {
    pal: { O: '#081826', L: '#bae6fd', M: '#38bdf8', D: '#0284c7' },
    grid: [
      '.......OO.......',
      '......OLLO......',
      '.....OLLMMO.....',
      '....OLLMMMMO....',
      '...OLLMMMMMMO...',
      '..OLLMMMMDDDD0..',
      '..OLMMMMDDDDMO..',
      '...OLMMMDDDMO...',
      '....OLMMDDMO....',
      '.....OLMDMO.....',
      '......OLMO......',
      '.......OO.......',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  ss_ng: {
    pal: { O: '#1a1205', W: '#ffffff', Y: '#fde047', G: '#f59e0b' },
    grid: [
      '.......OO.......',
      '......OYYO......',
      '.....OYYYYO.....',
      '....OYYWWYYO....',
      '...OYYWWWWYYO...',
      '..OYYWWWWWWYYO..',
      '.OYYWWWWWWWWYYO.',
      'OYYWWWWWWWWWWYYO',
      '.OYYWWWWWWWWYYO.',
      '..OYYWWWWWWYYO..',
      '...OYYWWWWYYO...',
      '....OYYWWYYO....',
      '.....OYYYYO.....',
      '......OYYO......',
      '.......OO.......',
      '................'
    ]
  },
  sps_ng: {
    pal: { O: '#061526', W: '#ffffff', C: '#7dd3fc', B: '#0284c7' },
    grid: [
      '.......OO.......',
      '......OCCO......',
      '.....OCCCCO.....',
      '....OCCWWCCO....',
      '...OCCWWWWCCO...',
      '..OCCWWWWWWCCO..',
      '.OCCWWWWWWWWCCO.',
      'OCCWWWWWWWWWWCCO',
      '.OCCWWWWWWWWCCO.',
      '..OCCWWWWWWCCO..',
      '...OCCWWWWCCO...',
      '....OCCWWCCO....',
      '.....OCCCCO.....',
      '......OCCO......',
      '.......OO.......',
      '................'
    ]
  },
  skill_power: {
    pal: { O: '#1c0a0a', R: '#ef4444', Y: '#facc15', W: '#ffffff', S: '#cbd5e1' },
    grid: [
      '............OO..',
      '...........OSSO.',
      '..........OSSO..',
      '.........OSSO...',
      '..OO....OSSO....',
      '.OYYO..OSSO.....',
      'OYYYYOOSSO......',
      'OYYWWYYSO.......',
      '.OYYYYYO........',
      '..OYYYO.........',
      '...OYO..........',
      '....O...........',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  skill_wind: {
    pal: { O: '#061826', C: '#38bdf8', L: '#bae6fd', W: '#ffffff' },
    grid: [
      '....OOOOOOO.....',
      '..OOLLLLLLLOO...',
      '.OLLCCCCCCCLLO..',
      'OLCCOOOOOOOCCLO.',
      'OLCO..OOOO.OCLO.',
      'OLCO.OLLLLOOCCO.',
      'OLCO.OLWWL.OCCO.',
      'OLCO.OLLLLOOCCO.',
      'OLCO..OOOOOCCLO.',
      '.OLLCCCCCCLLOO..',
      '..OOLLLLLLOO....',
      '....OOOOOO......',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  skill_heal: {
    pal: { O: '#061f12', G: '#22c55e', L: '#86efac', W: '#ffffff' },
    grid: [
      '.....OOOOOO.....',
      '.....OLLLLO.....',
      '.....OLWWLO.....',
      '.....OLWWLO.....',
      '.OOOOOLWWLOOOOO.',
      'OLLLLLLWWLLLLLLO',
      'OLWWWWWWWWWWWWLO',
      'OLWWWWWWWWWWWWLO',
      'OLLLLLLWWLLLLLLO',
      '.OOOOOLWWLOOOOO.',
      '.....OLWWLO.....',
      '.....OLWWLO.....',
      '.....OLLLLO.....',
      '.....OOOOOO.....',
      '................',
      '................'
    ]
  },
  skill_might: {
    pal: { O: '#1f1205', G: '#f59e0b', Y: '#fde047', R: '#ef4444', W: '#ffffff' },
    grid: [
      '.......OO.......',
      '......OYYO......',
      '.....OYYYYO.....',
      '....OYYWWYYO....',
      '...OYYWWWWYYO...',
      '..OYYWWOOWWYYO..',
      '...OO.OYYO.OO...',
      '......OYYO......',
      '......OYYO......',
      '......OYYO......',
      '......OGGO......',
      '......OGGO......',
      '......OOOO......',
      '................',
      '................',
      '................'
    ]
  },
  loot_bag: {
    pal: { O: '#1c1208', B: '#b45309', L: '#f59e0b', G: '#fde047' },
    grid: [
      '.....OOOOOO.....',
      '....OLLLLLLO....',
      '.....OOGGOO.....',
      '....OLLLLLLO....',
      '...OLLLLLLLLO...',
      '..OLLBBBBBBLLO..',
      '..OLBBBBBBBBLO..',
      '..OLBBGGGGBBLO..',
      '..OLBBBBBBBBLO..',
      '...OLBBBBBBBO...',
      '....OOOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  adena: {
    pal: { O: '#1f1404', G: '#eab308', Y: '#fef08a', D: '#a16207' },
    grid: [
      '.....OOOOOO.....',
      '...OOYYYYYYOO...',
      '..OYYGGGGGGYYO..',
      '.OYYGYYYYYYGYYO.',
      '.OYGYYOOOOYYGYO.',
      '.OYGYO....OYGYO.',
      '.OYGYYOOOOYYGYO.',
      '.OYGYYYYYYYYGYO.',
      '.OYGYO....OYGYO.',
      '.OYYGYYYYYYGYYO.',
      '..OYYDDDDDDYYO..',
      '...OOYYYYYYOO...',
      '.....OOOOOO.....',
      '................',
      '................',
      '................'
    ]
  },
  hero: {
    pal: { O: '#0f172a', S: '#fde68a', A: '#3b82f6', L: '#93c5fd', G: '#fbbf24', H: '#78350f', W: '#e2e8f0' },
    grid: [
      '.....OOOOOO.....',
      '....OHHHHHHO....',
      '....OSSSSSSO....',
      '....OSOSSOSO....',
      '.....OSSSSO.....',
      '...OOAAAAAAOO...',
      '..OALLGGGGLLAO..',
      '.WOALLGGGGLLAO..',
      '.WO.OAAAAAAO.O..',
      '.WO.OAAAAAAO....',
      '.WO..OAAAAO.....',
      '.GO..OHO.OHO....',
      '.....OHO.OHO....',
      '....OOOO.OOOO...',
      '................',
      '................'
    ]
  },
  mob: {
    pal: { O: '#1a090d', R: '#dc2626', L: '#f87171', Y: '#fde047', D: '#7f1d1d', W: '#f8fafc' },
    grid: [
      '...OO......OO...',
      '..ORRO....ORRO..',
      '..ORLLOOOORLLO..',
      '...ORLLLLLLRO...',
      '..ORLYYOOYYLRO..',
      '..ORLLLLLLLLRO..',
      '...ORWWWWWWRO...',
      '..OORRRRRRRROO..',
      '.ORRRDDDDDDRRRO.',
      '.OR.ORDDDDRO.RO.',
      '....ORDDDDRO....',
      '....ORROORRO....',
      '...OORROORROO...',
      '................',
      '................',
      '................'
    ]
  }
};

function resolveTemplateKey(key) {
  if (key.includes('sword_d')) return 'sword_d';
  if (key.includes('sword')) return 'sword_ng';
  if (key.includes('bow')) return 'bow_ng';
  if (key.includes('staff')) return 'staff_ng';
  if (key.includes('armor_d')) return 'armor_d';
  if (key.includes('armor')) return 'armor_ng';
  if (key.includes('stem')) return 'res_stem';
  if (key.includes('iron')) return 'res_iron';
  if (key.includes('coal')) return 'res_coal';
  if (key.includes('steel') && !key.includes('rec')) return 'res_steel';
  if (key.includes('key_')) return 'key_sword_d';
  if (key.includes('rec_') || key.includes('ewd') || key.includes('ead')) return 'scroll';
  if (key.includes('cryst')) return 'cryst_d';
  if (key.includes('sps')) return 'sps_ng';
  if (key.includes('ss')) return 'ss_ng';
  if (key.includes('power_strike')) return 'skill_power';
  if (key.includes('wind_strike') || key.includes('fireball')) return 'skill_wind';
  if (key.includes('heal')) return 'skill_heal';
  if (key.includes('might')) return 'skill_might';
  if (key.includes('loot')) return 'loot_bag';
  if (key.includes('adena')) return 'adena';
  if (key.startsWith('hero')) return 'hero';
  if (key.startsWith('mob')) return 'mob';
  return null;
}

function drawTileCanvas(key, size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const palettes = {
    tile_talking_island: ['#17281e', '#20382a', '#2b4a37', '#436e4d'],
    tile_gludio: ['#23271d', '#2f3526', '#3c4430', '#545f42'],
    tile_cruma: ['#161b26', '#1f2636', '#2a344a', '#3a4866'],
    tile_dragon_valley: ['#241518', '#331d21', '#45272c', '#5e353b'],
    tile_aden: ['#1c1d28', '#262838', '#33364c', '#474c6b'],
    tile_goddard: ['#291815', '#3b221e', '#4f2e28', '#6e3f37'],
    tile_imperial: ['#1c1524', '#281e33', '#362845', '#4c3861']
  };
  const cols = palettes[key] || palettes.tile_talking_island;
  ctx.fillStyle = cols[0];
  ctx.fillRect(0, 0, size, size);
  const step = 4;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
      const idx = hash % 11;
      if (idx < 3) {
        ctx.fillStyle = cols[1];
        ctx.fillRect(x, y, step, step);
      } else if (idx === 4) {
        ctx.fillStyle = cols[2];
        ctx.fillRect(x, y, step, step);
      } else if (idx === 7) {
        ctx.fillStyle = cols[3];
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  return c;
}

function makePlaceholderCanvas(key, size = 32) {
  if (key.startsWith('tile_')) return drawTileCanvas(key, 64);

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const tplName = resolveTemplateKey(key);
  const tpl = tplName ? SPRITE_MAPS[tplName] : null;

  if (!key.startsWith('hero') && !key.startsWith('mob') && !key.startsWith('vfx')) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#181e2c');
    grad.addColorStop(1, '#0d111a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = key.includes('_d') || key.includes('cryst') ? '#38bdf8' : '#7a6234';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
  }

  if (tpl) {
    const scale = Math.max(1, Math.floor((size - 4) / 16));
    const offset = Math.floor((size - 16 * scale) / 2);
    for (let r = 0; r < 16; r++) {
      const row = tpl.grid[r];
      for (let colIdx = 0; colIdx < 16; colIdx++) {
        const ch = row[colIdx];
        if (ch && ch !== '.' && tpl.pal[ch]) {
          ctx.fillStyle = tpl.pal[ch];
          ctx.fillRect(offset + colIdx * scale, offset + r * scale, scale, scale);
        }
      }
    }
    return c;
  }

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(key.split('_').pop().slice(0, 3).toUpperCase(), size / 2, size / 2);
  return c;
}

export function initAssets() {
  for (const [key, path] of Object.entries(ASSET_MANIFEST)) {
    const img = new Image();
    img.src = path;
    img.onload = () => {
      loadedImages.set(key, img);
      fallbackDataUrls.delete(key);
    };
    img.onerror = () => {
      const sz = key.startsWith('hero') || key.startsWith('mob') ? 48 : 32;
      loadedImages.set(key, makePlaceholderCanvas(key, sz));
    };
  }
}

export function getSprite(key) {
  if (!loadedImages.has(key)) {
    const sz = key.startsWith('hero') || key.startsWith('mob') ? 48 : 32;
    loadedImages.set(key, makePlaceholderCanvas(key, sz));
  }
  return loadedImages.get(key);
}

export function getIconSrc(key) {
  const sprite = getSprite(key);
  if (sprite instanceof HTMLImageElement && sprite.complete && sprite.naturalWidth > 0) {
    return sprite.src;
  }
  if (!fallbackDataUrls.has(key)) {
    const c = sprite instanceof HTMLCanvasElement ? sprite : makePlaceholderCanvas(key, 32);
    fallbackDataUrls.set(key, c.toDataURL());
  }
  return fallbackDataUrls.get(key);
}
