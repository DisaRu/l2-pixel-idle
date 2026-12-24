import { ITEMS } from '../config/items.js?v=47';
import { BASE_CLASSES, expForNextLevel, calculateHeroStats } from '../config/stats.js?v=47';
import { ZONES } from '../config/zones.js?v=47';

const SAVE_KEY = 'l2_pixel_idle_v3';

export function getPetStats(petLvl = 1) {
  const lvl = Math.max(1, Math.min(10, petLvl));
  const minsTable = Array.of(1, 3, 6, 12, 20, 35, 55, 80, 100, 120);
  const cdMinsTable = Array.of(15, 25, 35, 50, 70, 95, 125, 160, 200, 240);
  const durationMins = minsTable[lvl - 1];
  const durationSec = durationMins * 60;
  const cooldownSec = cdMinsTable[lvl - 1] * 60;
  return {
    level: lvl,
    maxLevel: 10,
    duration: durationSec,
    cooldown: cooldownSec,
    durationMins,
    cooldownHours: +(cooldownSec / 3600).toFixed(2),
    speed: 145 + (lvl - 1) * 22,
    upgradeCost: lvl >= 10 ? null : Math.floor(350 * Math.pow(2.15, lvl - 1))
  };
}

export function createDefaultHeroSkills(classId) {
  return {
    skills: {
      power_strike: classId === 'fighter' ? 1 : 0,
      whirlwind: 0,
      vicious_stance: 0,
      wind_strike: classId === 'mystic' ? 1 : 0,
      blaze: 0,
      battle_heal: 0,
      empower: 0,
      spoil: classId === 'scavenger' ? 1 : 0,
      sweeper: classId === 'scavenger' ? 1 : 0,
      stun_attack: 0,
      create_item: classId === 'artisan' ? 1 : 0,
      wild_sweep: 0,
      summon_golem: 0,
      weapon_mastery: 0,
      armor_mastery: 0
    },
    enabledSkills: {
      power_strike: true,
      whirlwind: true,
      vicious_stance: true,
      wind_strike: true,
      blaze: true,
      battle_heal: true,
      empower: true,
      spoil: true,
      stun_attack: true,
      wild_sweep: true,
      summon_golem: true
    }
  };
}

export function createHeroEntity(classId = 'fighter', name = 'Hero', weaponUid = null, armorUid = null) {
  const sk = createDefaultHeroSkills(classId);
  const hero = {
    id: 'hero_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    name,
    classId,
    level: 1,
    exp: 0,
    sp: 60,
    stopExp: false,
    zoneId: 'ti_spoil',
    hp: 100,
    mp: 50,
    isSitting: false,
    autoSs: classId !== 'mystic',
    autoSps: classId === 'mystic',
    pet: { level: 1, activeTimer: 0, cdTimer: 0 },
    equip: {
      weapon: weaponUid, shield: null, head: null, chest: armorUid,
      legs: null, gloves: null, boots: null, necklace: null,
      earring1: null, earring2: null, ring1: null, ring2: null
    },
    skills: { ...sk.skills },
    enabledSkills: { ...sk.enabledSkills },
    skillSettings: { healHpPct: 65 },
    buffs: [],
    logs: { damage: [], drop: [], spoil: [] },
    bgAccum: 0
  };
  return hero;
}

export function getClassCount(state, classId) {
  return (state.heroes || []).filter(h => h.classId === classId).length;
}

export function getHireCost(state, classId) {
  const totalHeroes = (state.heroes || []).length;
  const sameClassCount = getClassCount(state, classId);
  if (classId === 'artisan') {
    if (sameClassCount >= 1) return null; // Максимум 1 крафтер на аккаунт
    return 2500 + totalHeroes * 1000;
  }
  if (classId === 'scavenger') {
    if (sameClassCount === 0) return 3000;
    return Math.floor(15000 * Math.pow(4.2, sameClassCount - 1));
  }
  return Math.floor(2000 * Math.pow(3.5, Math.max(0, totalHeroes - 1)));
}

export function getActiveHero(state) {
  if (!state.heroes || state.heroes.length === 0) return null;
  return state.heroes.find(h => h.id === state.activeHeroId) || state.heroes[0];
}

export function saveRootToActiveHero(state) {
  const h = getActiveHero(state);
  if (!h) return;
  h.name = state.name;
  h.classId = state.classId;
  h.level = state.level;
  h.exp = state.exp;
  h.sp = state.sp || 0;
  h.stopExp = !!state.stopExp;
  h.zoneId = state.zoneId;
  h.hp = state.hp;
  h.mp = state.mp;
  h.isSitting = !!state.isSitting;
  h.autoSs = !!state.autoSs;
  h.autoSps = !!state.autoSps;
  h.pet = { ...(state.pet || { level: 1, activeTimer: 0, cdTimer: 0 }) };
  h.equip = { ...(state.equip || {}) };
  h.skills = { ...(state.skills || {}) };
  h.enabledSkills = { ...(state.enabledSkills || {}) };
  h.buffs = Array.isArray(state.buffs) ? [...state.buffs] : [];
  h.logs = state.logs || { damage: [], drop: [], spoil: [] };
  h.groundLoot = Array.isArray(state.groundLoot) ? state.groundLoot : [];
}

export function syncActiveHeroToRoot(state) {
  const h = getActiveHero(state);
  if (!h) return;
  state.activeHeroId = h.id;
  state.name = h.name;
  state.classId = h.classId;
  state.level = h.level;
  state.exp = h.exp;
  state.sp = h.sp || 0;
  state.stopExp = !!h.stopExp;
  state.zoneId = h.zoneId;
  state.hp = h.hp;
  state.mp = h.mp;
  state.isSitting = !!h.isSitting;
  state.autoSs = !!h.autoSs;
  state.autoSps = !!h.autoSps;
  state.pet = h.pet;
  state.equip = h.equip;
  if (!h.statUpgrades) h.statUpgrades = {};
  state.statUpgrades = h.statUpgrades;
  state.skills = h.skills;
  state.enabledSkills = h.enabledSkills;
  state.skillSettings = h.skillSettings || { healHpPct: 65 };
  state.buffs = h.buffs;
  state.logs = h.logs;
  state.groundLoot = Array.isArray(h.groundLoot) ? h.groundLoot : [];
}

export function ensureHeroesRoster(state) {
  if (!Array.isArray(state.learnedRecipes)) state.learnedRecipes = [];
  if (!Array.isArray(state.defeatedBosses)) state.defeatedBosses = [];
  if (!Array.isArray(state.heroes) || state.heroes.length === 0) {
    const h = createHeroEntity(state.classId || 'fighter', state.name || 'Hero');
    h.level = state.level || 1;
    h.exp = state.exp || 0;
    h.sp = state.sp || 60;
    h.stopExp = !!state.stopExp;
    h.zoneId = state.zoneId || 'ti_spoil';
    h.hp = state.hp || 100;
    h.mp = state.mp || 50;
    h.pet = state.pet || { level: 1, activeTimer: 0, cdTimer: 0 };
    if (state.equip) h.equip = { ...h.equip, ...state.equip };
    if (state.skills) h.skills = { ...h.skills, ...state.skills };
    if (state.enabledSkills) h.enabledSkills = { ...h.enabledSkills, ...state.enabledSkills };
    state.heroes = [h];
    state.activeHeroId = h.id;
  }
  const validZoneIds = new Set(ZONES.map(z => z.id));
  for (const h of state.heroes) {
    if (!validZoneIds.has(h.zoneId)) h.zoneId = 'ti_spoil';
  }
  syncActiveHeroToRoot(state);
  return state;
}

export function switchActiveHero(state, heroId) {
  if (!state.heroes || state.activeHeroId === heroId) return false;
  const target = state.heroes.find(h => h.id === heroId);
  if (!target) return false;
  saveRootToActiveHero(state);
  state.activeHeroId = target.id;
  syncActiveHeroToRoot(state);
  return true;
}

export function hireHero(state, classId, name) {
  const cost = getHireCost(state, classId);
  if (cost === null || state.adena < cost) return null;
  const cls = BASE_CLASSES[classId];
  if (!cls) return null;

  saveRootToActiveHero(state);
  state.adena -= cost;

  const hero = createHeroEntity(classId, name || cls.shortName, null, null);
  const st = calculateHeroStats({ ...hero, inventory: state.inventory }, ITEMS);
  hero.hp = st.maxHp;
  hero.mp = st.maxMp;

  state.heroes.push(hero);
  state.activeHeroId = hero.id;
  syncActiveHeroToRoot(state);
  pushLog(state, 'damage', `Нанят новый герой: ${hero.name} (${cls.name})!`);
  return hero;
}

export function createInitialState(classId = 'fighter', name = 'Hero') {
  const cls = BASE_CLASSES[classId] || BASE_CLASSES.fighter;
  const starterWeaponUid = 'uid_start_wpn';
  const starterArmorUid = 'uid_start_arm';
  const firstHero = createHeroEntity(classId, name, starterWeaponUid, starterArmorUid);

  const state = {
    initialized: true,
    activeHeroId: firstHero.id,
    heroes: [firstHero],
    adena: 250,
    learnedRecipes: [],
    defeatedBosses: [],
    inventory: [
      { uid: starterWeaponUid, itemId: cls.starterWeapon, count: 1, enchant: 0 },
      { uid: starterArmorUid, itemId: 'armor_ng', count: 1, enchant: 0 },
      { uid: 'uid_ss', itemId: 'ss_ng', count: classId === 'mystic' ? 30 : 120, enchant: 0 },
      { uid: 'uid_sps', itemId: 'sps_ng', count: classId === 'mystic' ? 120 : 20, enchant: 0 }
    ],
    lastTick: Date.now()
  };

  syncActiveHeroToRoot(state);
  const stats = calculateHeroStats(state, ITEMS);
  state.hp = stats.maxHp;
  state.mp = stats.maxMp;
  saveRootToActiveHero(state);
  return state;
}

export function findItemWearer(state, uid) {
  if (!uid || !state.heroes) return null;
  for (const h of state.heroes) {
    if (h.equip && Object.values(h.equip).includes(uid)) return h;
  }
  return null;
}

export function pushLog(state, channel, text, targetHero = null) {
  const logsObj = targetHero ? targetHero.logs : state.logs;
  if (!logsObj || !logsObj[channel]) return;
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  logsObj[channel].unshift(`[${ts}] ${text}`);
  if (logsObj[channel].length > 45) logsObj[channel].length = 45;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.initialized ? ensureHeroesRoster(parsed) : null;
  } catch (e) {
    return null;
  }
}

export function saveState(state) {
  try {
    saveRootToActiveHero(state);
    state.lastTick = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {}
}

export function resetSave() {
  localStorage.removeItem(SAVE_KEY);
}

export function getItemCount(state, itemId) {
  return state.inventory
    .filter(e => e.itemId === itemId)
    .reduce((acc, e) => acc + (e.count || 1), 0);
}

export function addItem(state, itemId, count = 1, enchant = 0) {
  const def = ITEMS[itemId];
  if (!def) return;
  if (def.stackable) {
    const existing = state.inventory.find(e => e.itemId === itemId);
    if (existing) {
      existing.count = (existing.count || 1) + count;
      return;
    }
    state.inventory.push({
      uid: 'uid_' + itemId + '_' + Math.random().toString(36).slice(2, 7),
      itemId,
      count,
      enchant: 0
    });
  } else {
    for (let i = 0; i < count; i++) {
      state.inventory.push({
        uid: 'uid_' + itemId + '_' + Math.random().toString(36).slice(2, 8),
        itemId,
        count: 1,
        enchant
      });
    }
  }
}

export function removeItem(state, itemId, count = 1) {
  let left = count;
  for (let i = state.inventory.length - 1; i >= 0 && left > 0; i--) {
    const entry = state.inventory[i];
    if (entry.itemId !== itemId) continue;
    if (findItemWearer(state, entry.uid)) continue;
    const take = Math.min(entry.count || 1, left);
    entry.count = (entry.count || 1) - take;
    left -= take;
    if (entry.count <= 0) state.inventory.splice(i, 1);
  }
  return left === 0;
}

export function grantExpForHero(state, hero, amount, spAmount = null) {
  const spGain = spAmount !== null ? spAmount : Math.max(1, Math.floor(amount * 0.28));
  hero.sp = (hero.sp || 0) + spGain;
  if (hero.stopExp) {
    if (hero.id === state.activeHeroId) state.sp = hero.sp;
    return 0;
  }
  hero.exp += amount;
  let leveled = 0;
  while (hero.exp >= expForNextLevel(hero.level)) {
    hero.exp -= expForNextLevel(hero.level);
    hero.level += 1;
    leveled += 1;
  }
  if (leveled > 0) {
    const st = calculateHeroStats({ ...hero, inventory: state.inventory }, ITEMS);
    hero.hp = st.maxHp;
    hero.mp = st.maxMp;
    pushLog(state, 'damage', `★ LEVEL UP! ${hero.name} достиг Lv.${hero.level}!`, hero);
  }
  if (hero.id === state.activeHeroId) {
    syncActiveHeroToRoot(state);
  }
  return leveled;
}

export function grantExp(state, amount, spAmount = null) {
  const active = getActiveHero(state);
  if (!active) return 0;
  saveRootToActiveHero(state);
  return grantExpForHero(state, active, amount, spAmount);
}

export function applyDeathPenalty(state, targetHero = null) {
  const hero = targetHero || getActiveHero(state);
  if (!hero) return 0;
  if (!targetHero) saveRootToActiveHero(state);
  const curNeed = expForNextLevel(hero.level);
  let penalty = 0;
  let deleveled = false;
  if (hero.level > 1) {
    const prevNeed = expForNextLevel(hero.level - 1);
    const ratio = Math.min(1, Math.max(0, (hero.exp || 0) / Math.max(1, curNeed)));
    penalty = Math.max(1, Math.floor((hero.exp || 0) + prevNeed * (1 - ratio)));
    hero.level -= 1;
    hero.exp = Math.floor(prevNeed * ratio);
    deleveled = true;
  } else {
    penalty = Math.max(0, Math.floor(hero.exp || 0));
    hero.exp = 0;
  }
  hero.buffs = [];
  if (hero.id === state.activeHeroId) syncActiveHeroToRoot(state);
  const lvlNote = deleveled ? ` и понижен до Lv.${hero.level}` : '';
  pushLog(state, 'damage', `☠ ${hero.name} погиб! Потеряно ${penalty.toLocaleString()} EXP (-100%)${lvlNote}.`, hero);
  return penalty;
}

// Автономный фоновый фарм всех неактивных героев на их локациях
export function tickBackgroundHeroes(state, dt) {
  if (!state.heroes || state.heroes.length <= 1) return;
  for (const h of state.heroes) {
    if (h.id === state.activeHeroId) continue;

    // Таймер личного питомца героя
    if (h.pet && h.pet.activeTimer > 0) {
      h.pet.activeTimer = Math.max(0, h.pet.activeTimer - dt);
      if (h.pet.activeTimer === 0) {
        h.pet.cdTimer = getPetStats(h.pet.level).cooldown;
      }
    } else if (h.pet && h.pet.cdTimer > 0) {
      h.pet.cdTimer = Math.max(0, h.pet.cdTimer - dt);
    }

    const stats = calculateHeroStats({ ...h, inventory: state.inventory }, ITEMS);
    if (h.isSitting) {
      h.hp = Math.min(stats.maxHp, h.hp + stats.hpRegen * 3.0 * dt);
      h.mp = Math.min(stats.maxMp, h.mp + stats.mpRegen * 3.0 * dt);
      if (h.hp >= stats.maxHp * 0.9 && h.mp >= stats.maxMp * 0.8) h.isSitting = false;
      continue;
    }

    const zone = ZONES.find(z => z.id === h.zoneId) || ZONES[0];
    const mob = zone.mobs[0];
    const isMage = stats.weaponKind === 'magic' || h.classId === 'mystic';
    const dps = isMage ? stats.mAtk * 1.35 : stats.pAtk * (stats.atkSpd / 280);
    const packMult = 1 + ((zone.packSize || 1) - 1) * 0.45;
    const timePerKill = Math.max(2.6, (mob.maxHp / Math.max(8, dps)) * packMult + 1.4);

    // Проверка выживаемости твинка на споте
    const incomingDps = (mob.pAtk * (zone.packSize || 1) * 0.7) / Math.max(10, stats.pDef * 0.65);
    h.hp = Math.max(0, h.hp - incomingDps * dt + stats.hpRegen * 0.8 * dt);
    if (h.hp <= 0) {
      h.hp = Math.max(1, Math.floor(stats.maxHp * 0.25));
      h.isSitting = true;
      applyDeathPenalty(state, h);
      continue;
    }

    h.bgAccum = (h.bgAccum || 0) + dt;
    if (h.bgAccum >= timePerKill) {
      h.bgAccum -= timePerKill;
      const targetMob = zone.mobs[Math.floor(Math.random() * zone.mobs.length)];
      const diff = targetMob.lvl - h.level;
      const lvlMult = diff <= -9 ? 0.15 : (diff <= -6 ? 0.5 : (diff >= 6 ? 0.55 : 1.0));
      const hasPet = h.pet && h.pet.activeTimer > 0;
      const lootMult = hasPet ? 1.0 : 0.35;

      const expGain = Math.max(1, Math.floor(targetMob.exp * lvlMult));
      grantExpForHero(state, h, expGain);

      const adenaGain = Math.max(1, Math.floor((targetMob.adena.min + Math.random() * (targetMob.adena.max - targetMob.adena.min + 1)) * lvlMult * lootMult));
      state.adena += adenaGain;

      for (const d of (targetMob.drops || [])) {
        if (Math.random() < d.chance * lvlMult * lootMult) {
          const cnt = Math.floor(d.min + Math.random() * (d.max - d.min + 1));
          addItem(state, d.itemId, cnt);
          pushLog(state, 'drop', `[Фон] ${ITEMS[d.itemId]?.name} x${cnt}`, h);
        }
      }

      const spoilLvl = h.skills?.spoil || 0;
      const sweeperLvl = h.skills?.sweeper || 0;
      if (spoilLvl > 0 && sweeperLvl > 0 && h.enabledSkills?.spoil !== false && targetMob.spoil && h.mp >= 6) {
        h.mp -= 6;
        const spChance = Math.min(0.95, (0.52 + spoilLvl * 0.08) * lvlMult);
        if (Math.random() < spChance) {
          const yieldMult = 1 + (sweeperLvl - 1) * 0.22;
          for (const s of targetMob.spoil) {
            if (Math.random() < Math.min(0.98, s.chance * lvlMult)) {
              const cnt = Math.max(1, Math.round(Math.floor(s.min + Math.random() * (s.max - s.min + 1)) * yieldMult));
              addItem(state, s.itemId, cnt);
              pushLog(state, 'spoil', `[Фон Spoil] ${ITEMS[s.itemId]?.name} x${cnt}`, h);
            }
          }
        }
      }
      h.mp = Math.min(stats.maxMp, h.mp + stats.mpRegen * timePerKill);
    }
  }
}

export function simulateOfflineProgress(state) {
  const now = Date.now();
  const elapsedSec = Math.min(12 * 3600, Math.floor((now - (state.lastTick || now)) / 1000));
  if (elapsedSec < 30) return null;

  saveRootToActiveHero(state);
  let totalKills = 0;
  let totalExp = 0;
  let totalSp = 0;
  let totalAdena = 0;
  let totalPetMins = 0;
  const lootMap = {};
  const deadHeroes = [];

  for (const h of state.heroes) {
    const zone = ZONES.find(z => z.id === h.zoneId) || ZONES[0];
    const stats = calculateHeroStats({ ...h, inventory: state.inventory }, ITEMS);
    const isMage = stats.weaponKind === 'magic' || h.classId === 'mystic';
    const dps = isMage ? stats.mAtk * 1.35 : stats.pAtk * (stats.atkSpd / 280);
    const packSize = zone.packSize || 1;
    const avgMob = zone.mobs[0];

    // Расчёт выживаемости героя на споте за время офлайна
    const incomingDps = (avgMob.pAtk * packSize * 0.72) / Math.max(10, stats.pDef * 0.65);
    const netDrain = Math.max(0, incomingDps - stats.hpRegen * 0.85);
    let activeFarmSec = elapsedSec;
    let diedInOffline = false;

    if (netDrain > 0) {
      const timeToDie = Math.max(8, (h.hp || stats.maxHp) / netDrain);
      if (timeToDie < elapsedSec) {
        activeFarmSec = Math.floor(timeToDie);
        diedInOffline = true;
        h.hp = Math.max(1, Math.floor(stats.maxHp * 0.25));
        h.isSitting = true;
        applyDeathPenalty(state, h);
        deadHeroes.push(h.name);
        pushLog(state, 'damage', `[Офлайн] Герой погиб в ${zone.name} через ${Math.max(1, Math.floor(activeFarmSec / 60))} мин. и ушёл отдыхать.`, h);
      } else {
        h.hp = Math.max(1, Math.floor((h.hp || stats.maxHp) - netDrain * elapsedSec));
      }
    } else {
      h.hp = stats.maxHp;
    }

    let petCoveredSec = 0;
    if (h.pet && h.pet.activeTimer > 0) {
      const pStats = getPetStats(h.pet.level);
      petCoveredSec = Math.min(elapsedSec, h.pet.activeTimer);
      const remActive = h.pet.activeTimer - petCoveredSec;
      if (remActive > 0) {
        h.pet.activeTimer = remActive;
      } else {
        h.pet.activeTimer = 0;
        h.pet.cdTimer = Math.max(0, pStats.cooldown - (elapsedSec - petCoveredSec));
      }
    } else if (h.pet && h.pet.cdTimer > 0) {
      h.pet.cdTimer = Math.max(0, h.pet.cdTimer - elapsedSec);
    }
    totalPetMins += Math.round(Math.min(activeFarmSec, petCoveredSec) / 60);

    const packMult = 1 + (packSize - 1) * 0.45;
    const timePerKill = Math.max(2.5, (avgMob.maxHp / Math.max(8, dps)) * packMult + 1.5);
    const kills = Math.max(diedInOffline ? 0 : 1, Math.floor((activeFarmSec / timePerKill) * 0.78));
    totalKills += kills;

    let heroExp = 0;
    let heroSp = 0;
    const spoilLvl = h.skills?.spoil || 0;
    const sweeperLvl = h.skills?.sweeper || 0;

    // Если герой не умер — собирает 100% выпавшего дропа и Адены при заходе в игру!
    for (let k = 0; k < kills; k++) {
      const mob = zone.mobs[k % zone.mobs.length];
      const diff = mob.lvl - h.level;
      const lvlMult = diff <= -9 ? 0.15 : (diff <= -6 ? 0.5 : (diff >= 6 ? 0.55 : 1.0));

      const eG = Math.max(1, Math.floor(mob.exp * lvlMult));
      const sG = Math.max(1, Math.floor(mob.exp * 0.28 * lvlMult));
      heroExp += eG;
      heroSp += sG;
      totalAdena += Math.floor((mob.adena.min + Math.random() * (mob.adena.max - mob.adena.min + 1)) * lvlMult);

      for (const d of (mob.drops || [])) {
        if (Math.random() < d.chance * lvlMult) {
          const cnt = Math.floor(d.min + Math.random() * (d.max - d.min + 1));
          lootMap[d.itemId] = (lootMap[d.itemId] || 0) + cnt;
        }
      }
      if (spoilLvl > 0 && sweeperLvl > 0 && h.enabledSkills?.spoil !== false && mob.spoil) {
        const chance = Math.min(0.95, (0.52 + spoilLvl * 0.08) * lvlMult);
        if (Math.random() < chance) {
          const yieldMult = 1 + (sweeperLvl - 1) * 0.22;
          for (const s of mob.spoil) {
            if (Math.random() < Math.min(0.98, s.chance * lvlMult)) {
              const cnt = Math.max(1, Math.round(Math.floor(s.min + Math.random() * (s.max - s.min + 1)) * yieldMult));
              lootMap[s.itemId] = (lootMap[s.itemId] || 0) + cnt;
            }
          }
        }
      }
    }

    if (!h.stopExp) totalExp += heroExp;
    totalSp += heroSp;
    grantExpForHero(state, h, heroExp, heroSp);
  }

  state.adena += totalAdena;
  for (const [itemId, cnt] of Object.entries(lootMap)) {
    addItem(state, itemId, cnt);
  }
  syncActiveHeroToRoot(state);
  state.lastTick = now;

  return { elapsedSec, petMins: totalPetMins, kills: totalKills, totalExp, totalSp, totalAdena, lootMap, deadHeroes };
}
