export const SKILLS = {
  // === HUMAN FIGHTER ===
  power_strike: {
    id: 'power_strike',
    name: 'Power Strike',
    icon: 'skill_power_strike',
    type: 'active',
    isMagic: false,
    mpCost: 8,
    cooldown: 3.2,
    maxLvl: 10,
    baseExpCost: 45,
    basePower: 22,
    powerPerLvl: 14,
    classes: ['fighter'],
    desc: 'Мощный рубящий удар по одиночной цели.'
  },
  whirlwind: {
    id: 'whirlwind',
    name: 'Whirlwind (AoE)',
    icon: 'skill_power_strike',
    type: 'aoe',
    isMagic: false,
    mpCost: 16,
    cooldown: 5.5,
    maxLvl: 8,
    baseExpCost: 90,
    basePower: 18,
    powerPerLvl: 11,
    classes: ['fighter'],
    desc: 'Вихрь клинка: бьёт СРАЗУ ВСЮ пачку мобов вокруг героя!'
  },
  vicious_stance: {
    id: 'vicious_stance',
    name: 'Vicious Stance',
    icon: 'skill_might',
    type: 'buff',
    isMagic: false,
    mpCost: 14,
    duration: 60,
    cooldown: 15,
    maxLvl: 6,
    baseExpCost: 100,
    classes: ['fighter'],
    desc: 'Боевая стойка: повышает шанс крита (+25 + 8/ур) и силу крита.'
  },

  // === HUMAN MYSTIC ===
  wind_strike: {
    id: 'wind_strike',
    name: 'Wind Strike',
    icon: 'skill_wind_strike',
    type: 'active',
    isMagic: true,
    projectile: 'vfx_wind_strike',
    mpCost: 9,
    cooldown: 2.6,
    maxLvl: 10,
    baseExpCost: 45,
    basePower: 26,
    powerPerLvl: 16,
    classes: ['mystic'],
    desc: 'Быстрый магический удар вихрем ветра.'
  },
  blaze: {
    id: 'blaze',
    name: 'Blaze',
    icon: 'skill_wind_strike',
    type: 'active',
    isMagic: true,
    projectile: 'vfx_fireball',
    mpCost: 18,
    cooldown: 5.0,
    maxLvl: 8,
    baseExpCost: 95,
    basePower: 48,
    powerPerLvl: 24,
    classes: ['mystic'],
    desc: 'Тяжёлый огненный шар с огромным уроном по жирным целям и Боссам.'
  },
  battle_heal: {
    id: 'battle_heal',
    name: 'Battle Heal',
    icon: 'skill_heal',
    type: 'heal',
    isMagic: true,
    mpCost: 14,
    cooldown: 5.5,
    maxLvl: 10,
    baseExpCost: 65,
    basePower: 38,
    powerPerLvl: 22,
    classes: ['mystic'],
    desc: 'Автоматически исцеляет героя при падении HP.'
  },
  empower: {
    id: 'empower',
    name: 'Empower',
    icon: 'skill_might',
    type: 'buff',
    isMagic: true,
    mpCost: 16,
    duration: 60,
    cooldown: 15,
    maxLvl: 6,
    baseExpCost: 105,
    classes: ['mystic'],
    desc: 'Магический бафф: увеличивает M.Atk (+15% + 4%/ур) и реген MP.'
  },

  // === DWARVEN SCAVENGER (СПОЙЛЕР) ===
  spoil: {
    id: 'spoil',
    name: 'Spoil (Оценка)',
    icon: 'skill_might',
    type: 'spoil',
    mpCost: 6,
    cooldown: 2.0,
    maxLvl: 6,
    baseExpCost: 50,
    classes: ['scavenger'],
    desc: 'Активный навык Спойлера: оценивает врага в бою (шанс 60% + 8%/ур) для сбора через Sweeper.'
  },
  sweeper: {
    id: 'sweeper',
    name: 'Sweeper (Сбор)',
    icon: 'skill_heal',
    type: 'passive',
    maxLvl: 5,
    baseExpCost: 70,
    classes: ['scavenger'],
    desc: 'Открывает сбор ресурсов со спойленых мобов! Увеличивает добычу (+20%/ур).'
  },
  stun_attack: {
    id: 'stun_attack',
    name: 'Stun Attack',
    icon: 'skill_power_strike',
    type: 'active',
    isMagic: false,
    mpCost: 11,
    cooldown: 4.5,
    maxLvl: 8,
    baseExpCost: 65,
    basePower: 20,
    powerPerLvl: 12,
    classes: ['scavenger'],
    desc: 'Удар с оглушением: наносит урон и станит цель на 2.5 сек.'
  },

  // === DWARVEN ARTISAN (КРАФТЕР) ===
  create_item: {
    id: 'create_item',
    name: 'Create Item (Крафт)',
    icon: 'skill_might',
    type: 'passive',
    maxLvl: 5,
    baseExpCost: 55,
    classes: ['artisan'],
    desc: 'Уровень крафта: Lv.1 Ресурсы, Lv.2 D, Lv.3 C, Lv.4 B, Lv.5 A, Lv.6 S (Lv.4+ шанс +1!)'
  },
  wild_sweep: {
    id: 'wild_sweep',
    name: 'Wild Sweep (AoE)',
    icon: 'skill_power_strike',
    type: 'aoe',
    isMagic: false,
    mpCost: 15,
    cooldown: 5.0,
    maxLvl: 8,
    baseExpCost: 80,
    basePower: 16,
    powerPerLvl: 10,
    classes: ['artisan'],
    desc: 'Размашистый удар молотом по всей пачке мобов.'
  },
  summon_golem: {
    id: 'summon_golem',
    name: 'Mechanic Golem',
    icon: 'skill_heal',
    type: 'buff',
    isMagic: false,
    mpCost: 18,
    duration: 50,
    cooldown: 20,
    maxLvl: 5,
    baseExpCost: 110,
    classes: ['artisan'],
    desc: 'Призывает на арену Механического Голема на 50с: голем сам атакует врагов и повышает P.Def!'
  },

  // === ОБЩИЕ МАСТЕРИ ===
  weapon_mastery: {
    id: 'weapon_mastery',
    name: 'Weapon Mastery',
    icon: 'skill_power_strike',
    type: 'passive',
    maxLvl: 10,
    baseExpCost: 85,
    classes: ['fighter', 'scavenger', 'artisan'],
    desc: 'Пассивно повышает P.Atk (+6 за уровень).'
  },
  armor_mastery: {
    id: 'armor_mastery',
    name: 'Armor Mastery',
    icon: 'skill_might',
    type: 'passive',
    maxLvl: 10,
    baseExpCost: 85,
    classes: ['fighter', 'mystic', 'scavenger', 'artisan'],
    desc: 'Пассивно повышает P.Def и M.Def (+5 за уровень).'
  }
};

export function getSkillUpgradeCost(skill, currentLvl) {
  return Math.floor(skill.baseExpCost * Math.pow(1.65, currentLvl));
}

export function getSkillPower(skill, lvl) {
  if (!lvl || lvl <= 0) return 0;
  return (skill.basePower || 0) + (lvl - 1) * (skill.powerPerLvl || 0);
}

export function getSkillEnchantInfo(skill, currentLvl) {
  const plusLvl = Math.max(0, (currentLvl || 0) - skill.maxLvl);
  const nextPlus = plusLvl + 1;
  const baseMaxSp = skill.baseExpCost * Math.pow(1.65, skill.maxLvl);
  const spCost = Math.floor(baseMaxSp * Math.pow(1.38, plusLvl));
  const adenaCost = Math.floor((1200 + skill.baseExpCost * 12) * Math.pow(1.45, plusLvl));
  const chance = Math.max(0.10, Math.round(0.85 * Math.pow(0.86, plusLvl) * 100) / 100);
  return { plusLvl, nextPlus, spCost, adenaCost, chance };
}
