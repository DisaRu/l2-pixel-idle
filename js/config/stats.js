// Формулы расчёта боевых и базовых статов (в духе Lineage 2)

export const BASE_CLASSES = {
  fighter: {
    name: 'Human Fighter',
    shortName: 'Fighter',
    roleDesc: 'Высокий физ. урон и криты, мастер ближнего и дальнего боя.',
    str: 40, dex: 30, con: 43, int: 21, wit: 11, men: 25,
    baseHp: 115, hpPerLvl: 19,
    baseMp: 45,  mpPerLvl: 7,
    basePAtk: 9, baseMAtk: 4,
    basePDef: 14, baseMDef: 10,
    baseAtkSpd: 310, baseCastSpd: 250,
    baseCrit: 45, baseSpeed: 118,
    spoilMult: 1.0,
    starterWeapon: 'sword_ng'
  },
  mystic: {
    name: 'Human Mystic',
    shortName: 'Mystic',
    roleDesc: 'Мощная магия ветра, огромный запас MP и самохил в бою.',
    str: 22, dex: 21, con: 27, int: 41, wit: 20, men: 39,
    baseHp: 85,  hpPerLvl: 12,
    baseMp: 85,  mpPerLvl: 16,
    basePAtk: 4, baseMAtk: 13,
    basePDef: 10, baseMDef: 16,
    baseAtkSpd: 250, baseCastSpd: 340,
    baseCrit: 35, baseSpeed: 112,
    spoilMult: 1.0,
    starterWeapon: 'staff_ng'
  },
  scavenger: {
    name: 'Dwarven Scavenger',
    shortName: 'Scavenger',
    roleDesc: 'Гном-спойлер: +50% шанс и добыча со Spoil, крепкая броня и HP.',
    str: 39, dex: 29, con: 45, int: 20, wit: 10, men: 27,
    baseHp: 125, hpPerLvl: 21,
    baseMp: 50,  mpPerLvl: 8,
    basePAtk: 8, baseMAtk: 4,
    basePDef: 16, baseMDef: 12,
    baseAtkSpd: 295, baseCastSpd: 240,
    baseCrit: 38, baseSpeed: 110,
    spoilMult: 1.5,
    starterWeapon: 'sword_ng'
  },
  artisan: {
    name: 'Dwarven Artisan',
    shortName: 'Artisan',
    roleDesc: 'Гном-крафтер: открывает рецепты крафта по уровню класса, +15% Адены.',
    str: 38, dex: 28, con: 44, int: 22, wit: 12, men: 28,
    baseHp: 120, hpPerLvl: 20,
    baseMp: 60,  mpPerLvl: 10,
    basePAtk: 8, baseMAtk: 5,
    basePDef: 15, baseMDef: 13,
    baseAtkSpd: 290, baseCastSpd: 250,
    baseCrit: 36, baseSpeed: 110,
    spoilMult: 1.0,
    craftBonus: 0.15,
    starterWeapon: 'sword_ng'
  }
};

export function expForNextLevel(lvl) {
  return Math.floor(100 * Math.pow(lvl, 2.15));
}

// Бонус от заточки как в L2: до +3 линейно, после +3 усиленный прирост
export function getEnchantBonus(itemDef, enchant) {
  if (!enchant || enchant <= 0) return {};
  const gMult = { NG: 1.0, D: 1.4, C: 1.9, B: 2.5, A: 3.3, S: 4.2 }[itemDef.grade] || 1.0;
  const isD = itemDef.grade && itemDef.grade !== 'NG';
  const mult = isD ? 2 : 1;
  const over = Math.max(0, enchant - 3);
  const normal = Math.min(3, enchant);

  if (itemDef.type === 'weapon') {
    return {
      pAtk: (normal * 2 + over * 4) * mult,
      mAtk: (normal * 2 + over * 3) * mult
    };
  }
  const isJewelry = ['necklace', 'earring', 'ring'].includes(itemDef.slot) || itemDef.type === 'accessory' || itemDef.type === 'jewelry';
  if (isJewelry) {
    return {
      mDef: (normal * 2 + over * 5) * mult,
      maxMp: (normal * 6 + over * 14) * mult
    };
  }
  if (itemDef.type === 'armor') {
    return {
      pDef: (normal * 1 + over * 3) * mult,
      mDef: (normal * 1 + over * 2) * mult,
      maxHp: enchant >= 4 ? (enchant - 3) * 15 * mult : 0
    };
  }
  return {};
}

export function calculateHeroStats(state, itemsDb) {
  const cls = BASE_CLASSES[state.classId] || BASE_CLASSES.fighter;
  const lvl = state.level;

  const stats = {
    str: cls.str, dex: cls.dex, con: cls.con,
    int: cls.int, wit: cls.wit, men: cls.men,
    maxHp: Math.floor((cls.baseHp + (lvl - 1) * cls.hpPerLvl) * (1 + (cls.con - 25) * 0.015)),
    maxMp: Math.floor((cls.baseMp + (lvl - 1) * cls.mpPerLvl) * (1 + (cls.men - 25) * 0.015)),
    hpRegen: 1.5 + lvl * 0.25,
    mpRegen: 1.0 + lvl * 0.2,
    pAtk: Math.floor((cls.basePAtk + lvl * 2.2) * (1 + (cls.str - 25) * 0.02)),
    mAtk: Math.floor((cls.baseMAtk + lvl * 2.5) * (1 + (cls.int - 25) * 0.025)),
    pDef: Math.floor(cls.basePDef + lvl * 1.8),
    mDef: Math.floor(cls.baseMDef + lvl * 1.6),
    atkSpd: Math.floor(cls.baseAtkSpd * (1 + (cls.dex - 25) * 0.01)),
    castSpd: Math.floor(cls.baseCastSpd * (1 + (cls.wit - 15) * 0.015)),
    critRate: cls.baseCrit + Math.floor((cls.dex - 20) * 1.5),
    critDmg: 2.0,
    accuracy: 45 + lvl * 2 + Math.floor(cls.dex * 0.5),
    evasion: 40 + lvl * 2 + Math.floor(cls.dex * 0.5),
    speed: cls.baseSpeed,
    spoilMult: cls.spoilMult || 1.0,
    attackRange: 42,
    weaponKind: 'melee',
    projectileSprite: null
  };

  for (const slot of Object.keys(state.equip)) {
    const invUid = state.equip[slot];
    if (!invUid) continue;
    const invItem = state.inventory.find(i => i.uid === invUid);
    if (!invItem) continue;
    const def = itemsDb[invItem.itemId];
    if (!def) continue;

    if (def.stats) {
      for (const [k, v] of Object.entries(def.stats)) {
        if (typeof stats[k] === 'number') stats[k] += v;
      }
    }
    const ench = getEnchantBonus(def, invItem.enchant || 0);
    for (const [k, v] of Object.entries(ench)) {
      if (typeof stats[k] === 'number') stats[k] += v;
    }

    if (def.type === 'weapon') {
      stats.weaponKind = def.weaponKind || 'melee';
      stats.attackRange = def.range || (stats.weaponKind === 'melee' ? 42 : 165);
      stats.projectileSprite = def.projectileSprite || null;
    }
  }

  const sk = state.skills || {};
  stats.spoilLvl = sk.spoil || 0;
  stats.sweeperLvl = sk.sweeper || 0;
  stats.craftLvl = sk.create_item || 0;
  if (sk.weapon_mastery > 0) {
    stats.pAtk += sk.weapon_mastery * 6;
  }
  if (sk.armor_mastery > 0) {
    stats.pDef += sk.armor_mastery * 5;
    stats.mDef += sk.armor_mastery * 5;
  }

  for (const buff of state.buffs) {
    if (buff.stats) {
      for (const [k, v] of Object.entries(buff.stats)) {
        if (typeof stats[k] === 'number') stats[k] += v;
      }
    }
    if (buff.mult) {
      for (const [k, v] of Object.entries(buff.mult)) {
        if (typeof stats[k] === 'number') stats[k] = Math.floor(stats[k] * v);
      }
    }
  }

  if (state.isSitting) {
    stats.hpRegen *= 2.8;
    stats.mpRegen *= 2.5;
  }

  const trainedBonus = {};
  const upg = state.statUpgrades || {};
  for (const def of STAT_TRAIN_DEFS) {
    trainedBonus[def.key] = (upg[def.key] || 0) * def.step;
  }
  stats.baseStats = {
    pAtk: Math.round(stats.pAtk),
    mAtk: Math.round(stats.mAtk),
    pDef: Math.round(stats.pDef),
    mDef: Math.round(stats.mDef),
    maxHp: Math.round(stats.maxHp),
    maxMp: Math.round(stats.maxMp),
    critRate: Math.round(stats.critRate)
  };
  stats.trainedBonus = trainedBonus;
  stats.pAtk += trainedBonus.pAtk || 0;
  stats.mAtk += trainedBonus.mAtk || 0;
  stats.pDef += trainedBonus.pDef || 0;
  stats.mDef += trainedBonus.mDef || 0;
  stats.maxHp += trainedBonus.maxHp || 0;
  stats.maxMp += trainedBonus.maxMp || 0;
  stats.critRate += trainedBonus.critRate || 0;

  return stats;
}

export function computeDamage({ atk, def, isMagic, critRate, critDmg, useShot, skillPower = 0 }) {
  const effectiveAtk = (atk + skillPower) * (useShot ? 2 : 1);
  const mitigation = Math.max(10, def);
  let raw = (effectiveAtk * 70) / mitigation;

  raw *= 0.9 + Math.random() * 0.2;

  const isCrit = Math.random() * 1000 < critRate;
  if (isCrit) {
    raw *= isMagic ? 2.5 : critDmg;
  }

  return {
    damage: Math.max(1, Math.floor(raw)),
    isCrit
  };
}

export const STAT_TRAIN_DEFS = [
  { key: 'pAtk', label: 'P.Atk', step: 1, baseAdena: 350, baseSp: 60, growth: 1.13 },
  { key: 'mAtk', label: 'M.Atk', step: 1, baseAdena: 350, baseSp: 60, growth: 1.13 },
  { key: 'pDef', label: 'P.Def', step: 1, baseAdena: 300, baseSp: 50, growth: 1.12 },
  { key: 'mDef', label: 'M.Def', step: 1, baseAdena: 300, baseSp: 50, growth: 1.12 },
  { key: 'maxHp', label: 'Max HP', step: 10, baseAdena: 250, baseSp: 45, growth: 1.11 },
  { key: 'maxMp', label: 'Max MP', step: 8, baseAdena: 250, baseSp: 45, growth: 1.11 },
  { key: 'critRate', label: 'Crit Rate', step: 1, baseAdena: 600, baseSp: 110, growth: 1.16 }
];

export function getStatTrainStepCost(def, currentPurchases) {
  const mult = Math.pow(def.growth, currentPurchases || 0);
  return {
    adena: Math.floor(def.baseAdena * mult),
    sp: Math.floor(def.baseSp * mult)
  };
}

export function getStatTrainBundle(def, currentPurchases, mode, availAdena, availSp) {
  let count = 0;
  let totalAdena = 0;
  let totalSp = 0;
  const maxIter = mode === 'max' ? 500 : (mode === 'x10' ? 10 : 1);

  for (let i = 0; i < maxIter; i++) {
    const stepCost = getStatTrainStepCost(def, (currentPurchases || 0) + i);
    if (mode === 'max') {
      if (totalAdena + stepCost.adena > availAdena || totalSp + stepCost.sp > availSp) break;
    }
    totalAdena += stepCost.adena;
    totalSp += stepCost.sp;
    count++;
  }

  if (mode === 'max' && count === 0) {
    const first = getStatTrainStepCost(def, currentPurchases || 0);
    return { count: 1, totalAdena: first.adena, totalSp: first.sp, bonusGain: def.step, affordable: false };
  }

  return {
    count,
    totalAdena,
    totalSp,
    bonusGain: count * def.step,
    affordable: count > 0 && availAdena >= totalAdena && availSp >= totalSp
  };
}
