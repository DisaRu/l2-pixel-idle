import { ITEMS } from '../config/items.js?v=18';
import { BASE_CLASSES, calculateHeroStats } from '../config/stats.js?v=18';
import { SKILLS, getSkillPower } from '../config/skills.js?v=18';
import { applyDeathPenalty, grantExpForHero, saveRootToActiveHero, syncActiveHeroToRoot } from './state.js?v=18';

export const PVP_ALLOWED_CLASSES = ['fighter', 'mystic'];

export function isPvpEligibleHero(hero) {
  return !!hero && PVP_ALLOWED_CLASSES.includes(hero.classId);
}

export function getPvpEligibleHeroes(state) {
  saveRootToActiveHero(state);
  return (state.heroes || []).filter(isPvpEligibleHero);
}

export function calcHeroCombatPower(hero, state) {
  if (!isPvpEligibleHero(hero)) return 0;
  const tempState = {
    ...state,
    ...hero,
    inventory: state.inventory || [],
    heroes: state.heroes || []
  };
  const st = calculateHeroStats(tempState, ITEMS);
  const atk = Math.max(st.pAtk, st.mAtk);
  const def = st.pDef + st.mDef * 0.85;
  const vit = st.maxHp * 0.14 + st.maxMp * 0.18;
  const crit = st.critRate * 2.2;
  const skBonus = Object.values(hero.skills || {}).reduce((a, b) => a + (b || 0) * 18, 0);
  return Math.max(10, Math.round(atk * 2.4 + def * 1.5 + vit + crit + hero.level * 25 + skBonus));
}

export function calcSquadCombatPower(state) {
  const fighters = getPvpEligibleHeroes(state)
    .map(h => calcHeroCombatPower(h, state))
    .sort((a, b) => b - a)
    .slice(0, 10);
  return fighters.reduce((acc, v) => acc + v, 0);
}

function buildHeroCombatant(hero, state, col, row) {
  const tempState = {
    ...state,
    ...hero,
    inventory: state.inventory || [],
    heroes: state.heroes || []
  };
  const st = calculateHeroStats(tempState, ITEMS);
  const cls = BASE_CLASSES[hero.classId] || BASE_CLASSES.fighter;
  return {
    uid: hero.id,
    heroRef: hero,
    side: 'player',
    name: hero.name,
    classId: hero.classId,
    shortName: cls.shortName,
    level: hero.level,
    col, // 0 = Тыл, 1 = Авангард
    row, // 0..4
    x: 0,
    y: 0,
    baseX: 0,
    baseY: 0,
    hp: st.maxHp,
    maxHp: st.maxHp,
    mp: st.maxMp,
    maxMp: st.maxMp,
    pAtk: st.pAtk,
    mAtk: st.mAtk,
    pDef: st.pDef,
    mDef: st.mDef,
    atkSpd: st.atkSpd,
    castSpd: st.castSpd,
    critRate: st.critRate,
    critDmg: st.critDmg,
    weaponKind: st.weaponKind || (hero.classId === 'mystic' ? 'magic' : 'melee'),
    skills: { ...(hero.skills || {}) },
    cooldowns: {},
    buffs: {},
    atkTimer: 0.4 + Math.random() * 0.4,
    lunge: 0,
    anim: 'idle',
    hitFlash: 0,
    power: calcHeroCombatPower(hero, state)
  };
}

function generateEnemyRoster(state, playerUnits) {
  const count = Math.max(1, Math.min(10, playerUnits.length));
  const totalPlayerPower = Math.max(80, playerUnits.reduce((s, u) => s + u.power, 0));
  const targetPower = totalPlayerPower * (0.94 + Math.random() * 0.12);
  const avgPower = targetPower / count;
  const avgLvl = Math.max(1, Math.round(playerUnits.reduce((s, u) => s + u.level, 0) / count));

  const namesF = ['Gladiator', 'Paladin', 'Warlord', 'Hawkeye', 'Dark Avenger', 'Destroyer', 'Tyrant', 'Blade Dancer'];
  const namesM = ['Sorcerer', 'Spellsinger', 'Spellhowler', 'Necromancer', 'Bishop', 'Prophet', 'Overlord', 'Warcryer'];

  // Выбираем свободные клетки справа: col 0 = Авангард врага, col 1 = Тыл врага
  const frontSlots = [2, 1, 3, 0, 4].map(r => ({ col: 0, row: r }));
  const backSlots = [2, 1, 3, 0, 4].map(r => ({ col: 1, row: r }));

  const enemies = [];
  for (let i = 0; i < count; i++) {
    const isMystic = Math.random() < 0.45;
    const classId = isMystic ? 'mystic' : 'fighter';
    const scale = 0.88 + Math.random() * 0.24;
    const uPower = Math.round(avgPower * scale);
    const lvl = Math.max(1, avgLvl + Math.floor(Math.random() * 3) - 1);

    const slot = !isMystic
      ? (frontSlots.shift() || backSlots.shift())
      : (backSlots.shift() || frontSlots.shift());

    const baseAtk = Math.max(12, Math.round(uPower * (isMystic ? 0.21 : 0.19)));
    const baseDef = Math.max(8, Math.round(uPower * (isMystic ? 0.09 : 0.14)));
    const maxHp = Math.max(110, Math.round(uPower * (isMystic ? 1.45 : 2.15)));
    const maxMp = Math.max(60, Math.round(uPower * (isMystic ? 1.65 : 0.75)));
    const critRate = Math.min(280, Math.max(35, Math.round(45 + lvl * 2.2)));
    const skLvl = Math.max(1, Math.min(12, Math.floor(lvl / 4) + 1));

    const namePool = isMystic ? namesM : namesF;
    const name = namePool[i % namePool.length] + ' #' + (10 + Math.floor(Math.random() * 89));

    enemies.push({
      uid: 'enemy_' + i + '_' + Math.random().toString(36).slice(2, 5),
      heroRef: null,
      side: 'enemy',
      name,
      classId,
      shortName: isMystic ? 'Mystic' : 'Fighter',
      level: lvl,
      col: slot.col, // 0 = Авангард врага, 1 = Тыл врага
      row: slot.row,
      x: 0,
      y: 0,
      baseX: 0,
      baseY: 0,
      hp: maxHp,
      maxHp,
      mp: maxMp,
      maxMp,
      pAtk: isMystic ? Math.round(baseAtk * 0.45) : baseAtk,
      mAtk: isMystic ? baseAtk : Math.round(baseAtk * 0.4),
      pDef: baseDef,
      mDef: isMystic ? Math.round(baseDef * 1.35) : Math.round(baseDef * 0.85),
      atkSpd: isMystic ? 240 : 320,
      castSpd: isMystic ? 340 : 220,
      critRate,
      critDmg: isMystic ? 2.05 : 1.9,
      weaponKind: isMystic ? 'magic' : 'melee',
      skills: isMystic
        ? { wind_strike: skLvl, blaze: Math.max(1, skLvl - 1), battle_heal: Math.max(1, skLvl - 1), empower: Math.max(1, skLvl - 2) }
        : { power_strike: skLvl, whirlwind: Math.max(1, skLvl - 1), vicious_stance: Math.max(1, skLvl - 1) },
      cooldowns: {},
      buffs: {},
      atkTimer: 0.4 + Math.random() * 0.4,
      lunge: 0,
      anim: 'idle',
      hitFlash: 0,
      power: uPower
    });
  }
  return enemies;
}

export class PvpArenaEngine {
  constructor(canvas, assets, state, onFinish = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.state = state;
    this.onFinish = onFinish;

    this.phase = 'setup'; // 'setup' | 'battle' | 'ended'
    this.setupTimer = 30.0;
    this.selectedHeroId = null;
    this.playerPlacements = {}; // heroId -> { col, row }
    this.enemyUnits = [];
    this.battleUnits = [];
    this.projectiles = [];
    this.vfxEffects = [];
    this.floaters = [];
    this.shakeTimer = 0;
    this.resultData = null;

    this.initMatch();
  }

  getCellRect(side, col, row) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cellW = 54;
    const cellH = 36;
    const startY = 30;
    const leftBaseX = 48;
    const rightBaseX = w - 48 - cellW * 2 - 6;
    const x = side === 'player'
      ? leftBaseX + col * (cellW + 4)
      : rightBaseX + col * (cellW + 4);
    const y = startY + row * (cellH + 3);
    return { x, y, w: cellW, h: cellH, cx: x + cellW / 2, cy: y + cellH / 2 + 4 };
  }

  initMatch() {
    const eligible = getPvpEligibleHeroes(this.state).slice(0, 10);
    this.playerPlacements = {};
    this.autoPlaceUnits(eligible);
    const previewUnits = this.buildPlayerUnits();
    this.enemyUnits = generateEnemyRoster(this.state, previewUnits);
    this.selectedHeroId = eligible[0]?.id || null;
  }

  autoPlaceUnits(eligibleList = null) {
    const eligible = eligibleList || getPvpEligibleHeroes(this.state).slice(0, 10);
    this.playerPlacements = {};
    const frontRows =;
    const backRows =;
    for (const h of eligible) {
      const isBack = h.classId === 'mystic';
      if (isBack && backRows.length > 0) {
        this.playerPlacements[h.id] = { col: 0, row: backRows.shift() };
      } else if (!isBack && frontRows.length > 0) {
        this.playerPlacements[h.id] = { col: 1, row: frontRows.shift() };
      } else if (frontRows.length > 0) {
        this.playerPlacements[h.id] = { col: 1, row: frontRows.shift() };
      } else if (backRows.length > 0) {
        this.playerPlacements[h.id] = { col: 0, row: backRows.shift() };
      }
    }
  }

  clearPlacements() {
    if (this.phase !== 'setup') return;
    this.playerPlacements = {};
  }

  handleCanvasTap(px, py) {
    if (this.phase !== 'setup') return false;
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 5; row++) {
        const r = this.getCellRect('player', col, row);
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
          const existingHeroId = Object.keys(this.playerPlacements).find(
            hid => this.playerPlacements[hid].col === col && this.playerPlacements[hid].row === row
          );
          if (existingHeroId) {
            // Если тапнули по занятой клетке — снимаем героя (или меняем на выбранного, если он другой)
            delete this.playerPlacements[existingHeroId];
            if (this.selectedHeroId && this.selectedHeroId !== existingHeroId) {
              this.playerPlacements[this.selectedHeroId] = { col, row };
            }
            return true;
          }
          if (this.selectedHeroId && Object.keys(this.playerPlacements).length < 10) {
            this.playerPlacements[this.selectedHeroId] = { col, row };
            // Автоматически выбираем следующего невыставленного героя для удобства
            const eligible = getPvpEligibleHeroes(this.state).slice(0, 10);
            const nextUnplaced = eligible.find(h => !this.playerPlacements[h.id]);
            if (nextUnplaced) this.selectedHeroId = nextUnplaced.id;
            return true;
          }
        }
      }
    }
    return false;
  }

  buildPlayerUnits() {
    const eligible = getPvpEligibleHeroes(this.state);
    const units = [];
    for (const [heroId, pos] of Object.entries(this.playerPlacements)) {
      const h = eligible.find(x => x.id === heroId);
      if (!h) continue;
