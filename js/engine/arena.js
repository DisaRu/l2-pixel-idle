import { ITEMS } from '../config/items.js?v=43';
import { calculateHeroStats, computeDamage } from '../config/stats.js?v=43';
import { SKILLS, getSkillPower } from '../config/skills.js?v=43';
import { applyDeathPenalty, grantExpForHero, saveRootToActiveHero } from './state.js?v=43';

export const ARENA_COMBAT_CLASSES = ['fighter', 'mystic'];

export function isArenaEligibleHero(hero) {
  return Boolean(hero && ARENA_COMBAT_CLASSES.includes(hero.classId));
}

export function getHeroArenaStats(state, hero) {
  return calculateHeroStats({
    ...state,
    id: hero.id,
    name: hero.name,
    classId: hero.classId,
    level: hero.level,
    equip: hero.equip || {},
    skills: hero.skills || {},
    statUpgrades: hero.statUpgrades || {},
    buffs: []
  }, ITEMS);
}

export function calcHeroCombatPower(state, hero) {
  if (!isArenaEligibleHero(hero)) return 0;
  const st = getHeroArenaStats(state, hero);
  const atk = Math.max(st.pAtk || 0, st.mAtk || 0);
  const def = (st.pDef || 0) + (st.mDef || 0);
  const vit = (st.maxHp || 0) * 0.14 + (st.maxMp || 0) * 0.12;
  const crit = (st.critRate || 0) * 1.6;
  const spd = ((st.atkSpd || 300) + (st.castSpd || 300)) * 0.12;
  return Math.max(10, Math.round(hero.level * 28 + atk * 2.4 + def * 1.4 + vit + crit + spd));
}

export function getSquadArenaPower(state) {
  const eligible = (state.heroes || []).filter(isArenaEligibleHero);
  const sorted = eligible
    .map(h => ({ hero: h, cp: calcHeroCombatPower(state, h) }))
    .sort((a, b) => b.cp - a.cp)
    .slice(0, 10);
  return { totalCp: sorted.reduce((acc, x) => acc + x.cp, 0), eligibleCount: eligible.length, topList: sorted };
}

const ENEMY_NAMES = ['Kain', 'Leona', 'Vesper', 'Sirius', 'Ares', 'Freya', 'Balthazar', 'Zaken', 'Elmore', 'Dion'];

export function generateArenaOpponent(state, eligiblePlayers, w = 360, h = 230) {
  const count = Math.max(1, Math.min(10, eligiblePlayers.length));
  const totalPlayerCp = Math.max(60, eligiblePlayers.reduce((s, h) => s + calcHeroCombatPower(state, h), 0));
  const targetTotalCp = Math.round(totalPlayerCp * (0.94 + Math.random() * 0.12));
  const avgLvl = Math.max(1, Math.round(eligiblePlayers.reduce((s, h) => s + h.level, 0) / count));

  const enemies = [];
  for (let i = 0; i < count; i++) {
    const classId = Math.random() < 0.52 ? 'fighter' : 'mystic';
    const unitCp = Math.max(30, Math.round((targetTotalCp / count) * (0.88 + Math.random() * 0.24)));
    const lvl = Math.max(1, avgLvl + Math.floor(Math.random() * 3) - 1);
    const isMage = classId === 'mystic';
    const maxHp = isMage ? Math.round(110 + lvl * 28 + unitCp * 0.65) : Math.round(160 + lvl * 40 + unitCp * 1.05);
    const maxMp = isMage ? Math.round(120 + lvl * 26 + unitCp * 0.65) : Math.round(65 + lvl * 14 + unitCp * 0.3);
    const skLvl = Math.max(1, Math.min(10, Math.floor(lvl / 4) + 1));

    const topY = 22;
    const midY = Math.round((topY + (h - 12)) / 2);
    const halfH = midY - topY;
    const colIdx = i % 5;
    const ex = Math.round(52 + colIdx * 64);
    const ey = Math.round(topY + (isMage ? halfH * 0.32 : halfH * 0.72));

    enemies.push({
      uid: 'enemy_' + i + '_' + Math.random().toString(36).slice(2, 6),
      side: 'enemy',
      name: ENEMY_NAMES[i % ENEMY_NAMES.length] + ' #' + (i + 1),
      classId,
      level: lvl,
      x: ex,
      y: ey,
      hp: maxHp, maxHp,
      mp: maxMp, maxMp,
      pAtk: isMage ? Math.round(lvl * 3 + unitCp * 0.04) : Math.round(lvl * 5.2 + unitCp * 0.16),
      mAtk: isMage ? Math.round(lvl * 5.8 + unitCp * 0.18) : Math.round(lvl * 2.5 + unitCp * 0.03),
      pDef: isMage ? Math.round(lvl * 2.6 + unitCp * 0.07) : Math.round(lvl * 4.2 + unitCp * 0.11),
      mDef: isMage ? Math.round(lvl * 4.0 + unitCp * 0.10) : Math.round(lvl * 2.8 + unitCp * 0.07),
      atkSpd: isMage ? 250 : 330,
      castSpd: isMage ? 350 : 220,
      critRate: isMage ? Math.min(240, 45 + lvl * 2) : Math.min(320, 65 + lvl * 3),
      critDmg: isMage ? 2.0 : 1.85,
      weaponKind: isMage ? 'magic' : 'melee',
      skills: isMage
        ? { wind_strike: skLvl, blaze: Math.max(1, skLvl - 1), battle_heal: Math.max(1, skLvl - 1), empower: Math.max(1, skLvl - 2) }
        : { power_strike: skLvl, whirlwind: Math.max(1, skLvl - 1), stun_attack: Math.max(1, skLvl - 2), vicious_stance: Math.max(1, skLvl - 1) },
      cp: unitCp,
      atkCd: 0.7 + Math.random() * 0.6,
      skillCd: 1.8 + Math.random() * 1.4,
      stunTimer: 0,
      anim: 'idle',
      animTimer: 0,
      buffs: {},
      lunge: 0
    });
  }
  return enemies;
}

export class PvpArenaEngine {
  constructor(canvas, assets, state, onMatchEnd = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.state = state;
    this.onMatchEnd = onMatchEnd;
    this.phase = 'setup';
    this.setupTimer = 30.0;
    this.selectedHeroId = null;
    this.placements = {}; // heroId -> { x, y }
    this.playerUnits = [];
    this.enemyUnits = [];
    this.projectiles = [];
    this.vfxEffects = [];
    this.floaters = [];
    this.result = null;
    this.opponentName = "Тренировочный отряд";
    this.opponentRating = 1000;
    this.isRealOpponent = false;
    this.initSetup();
  }

  initSetup() {
    saveRootToActiveHero(this.state);
    const eligible = (this.state.heroes || []).filter(isArenaEligibleHero).slice(0, 10);
    this.placements = {};
    this.playerUnits = [];
    this.selectedHeroId = eligible[0]?.id || null;
    this.enemyUnits = generateArenaOpponent(this.state, eligible, this.canvas.width, this.canvas.height);
  }

  syncUnitCoords() {}

  applyCloudDefender(defender) {
    if (!defender || !Array.isArray(defender.squad_snapshot) || !defender.squad_snapshot.length) return false;
    if (this.phase !== "setup") return false;
    const w = 360;
    const h = this.canvas?.height && this._dpr ? Math.round(this.canvas.height / this._dpr) : 230;
    const topY = 22;
    const midY = Math.round((topY + (h - 12)) / 2);
    const halfH = midY - topY;
    this.enemyUnits = defender.squad_snapshot.slice(0, 10).map((u, i) => {
      const isMage = u.classId === "mystic";
      const st = u.stats || {};
      const colIdx = i % 5;
      const ex = Math.round(52 + colIdx * 64);
      const ey = Math.round(topY + (isMage ? halfH * 0.32 : halfH * 0.72));
      return {
        uid: "cloud_enemy_" + i + "_" + Math.random().toString(36).slice(2, 6),
        side: "enemy",
        name: u.name || ("Боец #" + (i + 1)),
        classId: u.classId || "fighter",
        level: Math.max(1, Number(u.level) || 1),
        x: ex,
        y: ey,
        hp: st.maxHp || 200, maxHp: st.maxHp || 200,
        mp: st.maxMp || 100, maxMp: st.maxMp || 100,
        pAtk: st.pAtk || 20,
        mAtk: st.mAtk || 20,
        pDef: st.pDef || 15,
        mDef: st.mDef || 15,
        atkSpd: st.atkSpd || (isMage ? 250 : 330),
        castSpd: st.castSpd || (isMage ? 350 : 220),
        critRate: st.critRate || 60,
        critDmg: isMage ? 2.0 : 1.85,
        weaponKind: isMage ? "magic" : "melee",
        skills: u.skills || {},
        cp: Number(u.cp) || 50,
        atkCd: 0.7 + Math.random() * 0.6,
        skillCd: 1.8 + Math.random() * 1.4,
        stunTimer: 0,
        anim: "idle",
        animTimer: 0,
        buffs: {},
        lunge: 0
      };
    });
    this.opponentName = defender.nickname || "Игрок";
    this.opponentRating = defender.arena_rating || 1000;
    this.isRealOpponent = true;
    return true;
  }


  getLogicalSize() {
    const dpr = this._dpr || 1;
    return { w: Math.round(this.canvas.width / dpr), h: Math.round(this.canvas.height / dpr) };
  }

  getFieldBounds() {
    const { h } = this.getLogicalSize();
    const topY = 22;
    const botY = h - 12;
    const midY = Math.round((topY + botY) / 2);
    return { topY, midY, botY, halfH: midY - topY };
  }

  autoDeploy() {
    const eligible = (this.state.heroes || []).filter(isArenaEligibleHero).slice(0, 10);
    const { midY, halfH } = this.getFieldBounds();
    this.placements = {};
    let fIdx = 0;
    let bIdx = 0;
    for (const h of eligible) {
      const isMage = h.classId === 'mystic';
      if (isMage) {
        const x = Math.round(52 + (bIdx % 5) * 64);
        const y = Math.round(midY + halfH * 0.68);
        this.placements[h.id] = { x, y };
        bIdx++;
      } else {
        const x = Math.round(52 + (fIdx % 5) * 64);
        const y = Math.round(midY + halfH * 0.28);
        this.placements[h.id] = { x, y };
        fIdx++;
      }
    }
    this.rebuildPlayerUnits();
  }

  rebuildPlayerUnits() {
    const eligible = (this.state.heroes || []).filter(isArenaEligibleHero);
    this.playerUnits = [];
    for (const [heroId, pos] of Object.entries(this.placements)) {
      const hero = eligible.find(h => h.id === heroId);
      if (!hero) continue;
      const st = getHeroArenaStats(this.state, hero);
      const isMage = hero.classId === 'mystic';
      this.playerUnits.push({
        uid: hero.id, heroRef: hero, side: 'player', name: hero.name,
        classId: hero.classId, level: hero.level,
        x: pos.x, y: pos.y,
        hp: st.maxHp, maxHp: st.maxHp, mp: st.maxMp, maxMp: st.maxMp,
        pAtk: st.pAtk, mAtk: st.mAtk, pDef: st.pDef, mDef: st.mDef,
        atkSpd: st.atkSpd, castSpd: st.castSpd, critRate: st.critRate, critDmg: st.critDmg,
        weaponKind: st.weaponKind || (isMage ? 'magic' : 'melee'),
        skills: { ...(hero.skills || {}) }, cp: calcHeroCombatPower(this.state, hero),
        atkCd: 0.6 + Math.random() * 0.5, skillCd: 1.5 + Math.random() * 1.2,
        stunTimer: 0, anim: 'idle', animTimer: 0, buffs: {}, lunge: 0
      });
    }
  }

  handleCanvasTap(px, py) {
    if (this.phase !== 'setup') return false;
    // Проверяем, не кликнул ли игрок по уже стоящему своему герою — если да, возвращаем его обратно в колоду
    for (const [heroId, pos] of Object.entries(this.placements)) {
      if (Math.hypot(px - pos.x, py - pos.y) <= 22) {
        delete this.placements[heroId];
        this.selectedHeroId = heroId;
        this.rebuildPlayerUnits();
        return true;
      }
    }
    const { midY, botY } = this.getFieldBounds();
    const { w: lw } = this.getLogicalSize();
    if (py >= midY + 8 && py <= botY && this.selectedHeroId && Object.keys(this.placements).length < 10) {
      const clampedX = Math.max(54, Math.min(lw - 24, Math.round(px)));
      const clampedY = Math.max(midY + 18, Math.min(botY - 6, Math.round(py)));
      this.placements[this.selectedHeroId] = { x: clampedX, y: clampedY };
      const eligible = (this.state.heroes || []).filter(isArenaEligibleHero).slice(0, 10);
      const next = eligible.find(x => !this.placements[x.id]);
      this.selectedHeroId = next ? next.id : null;
      this.rebuildPlayerUnits();
      return true;
    }
    return false;
  }

  handleCanvasClick(px, py) { return this.handleCanvasTap(px, py); }

  startBattle() {
    if (this.phase !== 'setup') return;
    if (Object.keys(this.placements).length === 0) this.autoDeploy();
    if (this.playerUnits.length === 0) return;
    this.phase = 'battle';
  }

  addFloater(x, y, text, color = '#fff', big = false) {
    this.floaters.push({ x, y, text, color, big, life: 1.0 });
  }

  spawnVfx(type, x, y, color, life = 0.35, opts = {}) {
    this.vfxEffects.push({ type, x, y, color, life, maxLife: life, ...opts });
  }

  pickTarget(attacker, enemies) {
    const alive = enemies.filter(e => e.hp > 0);
    if (!alive.length) return null;
    alive.sort((a, b) => Math.hypot(a.x - attacker.x, a.y - attacker.y) - Math.hypot(b.x - attacker.x, b.y - attacker.y));
    return alive[0];
  }

  stepUnit(u, allies, enemies, dt) {
    if (u.hp <= 0) return;
    if (u.lunge > 0) u.lunge = Math.max(0, u.lunge - dt * 4.5);
    if (u.animTimer > 0) {
      u.animTimer -= dt;
      if (u.animTimer <= 0) u.anim = 'idle';
    }
    if (u.stunTimer > 0) {
      u.stunTimer = Math.max(0, u.stunTimer - dt);
      return;
    }

    u.mp = Math.min(u.maxMp, u.mp + dt * 2.5);
    const isMage = u.classId === 'mystic';
    u.atkCd -= dt;
    u.skillCd -= dt;

    if (u.skills?.empower > 0 && !u.buffs.empower && u.mp >= 18) {
      u.mp -= 18; u.buffs.empower = u.skills.empower;
      u.anim = 'cast'; u.animTimer = 0.45;
      this.spawnVfx('ring', u.x, u.y, '#c084fc', 0.45);
      this.addFloater(u.x, u.y - 20, 'Empower!', '#c084fc');
      return;
    }
    if (u.skills?.vicious_stance > 0 && !u.buffs.vicious && u.mp >= 14) {
      u.mp -= 14; u.buffs.vicious = u.skills.vicious_stance;
      u.anim = 'cast'; u.animTimer = 0.45;
      this.spawnVfx('ring', u.x, u.y, '#fbbf24', 0.45);
      this.addFloater(u.x, u.y - 20, 'Vicious!', '#fbbf24');
      return;
    }

    if (u.skills?.battle_heal > 0 && u.skillCd <= 0 && u.mp >= 20) {
      const lowAlly = allies.filter(a => a.hp > 0 && a.hp < a.maxHp * 0.65).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (lowAlly) {
        u.mp -= 20; u.skillCd = 4.2; u.anim = 'cast'; u.animTimer = 0.45;
        const heal = Math.round(getSkillPower(SKILLS.battle_heal, u.skills.battle_heal) + u.mAtk * 0.65);
        lowAlly.hp = Math.min(lowAlly.maxHp, lowAlly.hp + heal);
        this.spawnVfx('ring', lowAlly.x, lowAlly.y, '#4ade80', 0.45);
        this.addFloater(lowAlly.x, lowAlly.y - 18, '+' + heal, '#4ade80', true);
        return;
      }
    }

    const target = this.pickTarget(u, enemies);
    if (!target) return;

    const isMelee = !isMage && u.weaponKind !== 'bow';
    const attackRange = isMelee ? 34 : 210;
    const dist = Math.hypot(target.x - u.x, target.y - u.y);

    if (dist > attackRange) {
      const moveSpeed = 105;
      u.x += ((target.x - u.x) / dist) * moveSpeed * dt;
      u.y += ((target.y - u.y) / dist) * moveSpeed * dt;
      return;
    }

    if (u.atkCd > 0) return;
    const spd = isMage ? u.castSpd : u.atkSpd;
    u.atkCd = Math.max(1.15, 480 / Math.max(120, spd));
    const empMult = u.buffs.empower ? (1.15 + (u.buffs.empower - 1) * 0.04) : 1.0;

    if (u.skillCd <= 0 && u.mp >= 14) {
      if (isMage) {
        if (u.skills?.blaze > 0 && u.mp >= 20) {
          u.mp -= 20; u.skillCd = 3.8; u.anim = 'cast'; u.animTimer = 0.45;
          const pwr = getSkillPower(SKILLS.blaze, u.skills.blaze);
          const { damage, isCrit } = computeDamage({ atk: u.mAtk * empMult + pwr, def: target.mDef, isMagic: true, critRate: u.critRate, critDmg: u.critDmg, useShot: true });
          this.launchProjectile(u, target, '#f97316', damage, isCrit);
          return;
        }
        if (u.skills?.wind_strike > 0) {
          u.mp -= 14; u.skillCd = 2.8; u.anim = 'cast'; u.animTimer = 0.4;
          const pwr = getSkillPower(SKILLS.wind_strike, u.skills.wind_strike);
          const { damage, isCrit } = computeDamage({ atk: u.mAtk * empMult + pwr, def: target.mDef, isMagic: true, critRate: u.critRate, critDmg: u.critDmg, useShot: true });
          this.launchProjectile(u, target, '#38bdf8', damage, isCrit);
          return;
        }
      } else {
        const aoeId = u.skills?.whirlwind > 0 ? 'whirlwind' : (u.skills?.wild_sweep > 0 ? 'wild_sweep' : null);
        if (aoeId && u.mp >= 20) {
          u.mp -= 20; u.skillCd = 4.4; u.anim = 'attack'; u.animTimer = 0.45; u.lunge = 1.0;
          const pwr = getSkillPower(SKILLS[aoeId], u.skills[aoeId]);
          this.spawnVfx('ring', u.x, u.y, '#fbbf24', 0.45);
          this.addFloater(u.x, u.y - 24, aoeId === 'whirlwind' ? 'Whirlwind!' : 'Wild Sweep!', '#fbbf24');
          const nearby = enemies.filter(e => e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) <= 75);
          for (const e of (nearby.length ? nearby : [target])) {
            const { damage, isCrit } = computeDamage({ atk: u.pAtk + pwr, def: e.pDef, isMagic: false, critRate: u.critRate, critDmg: u.critDmg, useShot: true });
            this.dealDamage(e, damage, isCrit);
          }
          return;
        }
        if (u.skills?.stun_attack > 0 && u.mp >= 18) {
          u.mp -= 18; u.skillCd = 4.5; u.anim = 'attack'; u.animTimer = 0.45; u.lunge = 1.0;
          const pwr = getSkillPower(SKILLS.stun_attack, u.skills.stun_attack);
          const { damage, isCrit } = computeDamage({ atk: u.pAtk + pwr, def: target.pDef, isMagic: false, critRate: u.critRate, critDmg: u.critDmg, useShot: true });
          this.spawnVfx('slash', target.x, target.y, '#facc15', 0.3, { big: true, flip: u.side === 'enemy' });
          this.dealDamage(target, damage, isCrit);
          if (target.hp > 0 && Math.random() < 0.65) {
            target.stunTimer = 2.2;
            this.addFloater(target.x, target.y - 26, 'STUN!', '#facc15', true);
          }
          return;
        }
        if (u.skills?.power_strike > 0) {
          u.mp -= 14; u.skillCd = 2.9; u.anim = 'attack'; u.animTimer = 0.4; u.lunge = 1.0;
          const pwr = getSkillPower(SKILLS.power_strike, u.skills.power_strike);
          const { damage, isCrit } = computeDamage({ atk: u.pAtk + pwr, def: target.pDef, isMagic: false, critRate: u.critRate, critDmg: u.critDmg, useShot: true });
          this.spawnVfx('slash', target.x, target.y, '#fbbf24', 0.28, { big: true, flip: u.side === 'enemy' });
          this.dealDamage(target, damage, isCrit);
          return;
        }
      }
    }

    const { damage, isCrit } = computeDamage({
      atk: isMage ? u.mAtk * empMult : u.pAtk,
      def: isMage ? target.mDef : target.pDef,
      isMagic: isMage, critRate: u.critRate, critDmg: u.critDmg, useShot: true
    });

    if (isMage || u.weaponKind === 'bow') {
      u.anim = 'cast'; u.animTimer = 0.35;
      this.launchProjectile(u, target, isMage ? '#38bdf8' : '#fde047', damage, isCrit);
    } else {
      u.anim = 'attack'; u.animTimer = 0.35; u.lunge = 1.0;
      this.spawnVfx('slash', target.x, target.y, '#e2e8f0', 0.25, { flip: u.side === 'enemy' });
      this.dealDamage(target, damage, isCrit);
    }
  }

  launchProjectile(u, target, color, damage, isCrit) {
    this.projectiles.push({
      x: u.x, y: u.y - 4, tx: target.x, ty: target.y - 4, color, life: 0.24,
      onHit: () => {
        if (target.hp > 0) {
          this.spawnVfx('ring', target.x, target.y, color, 0.25);
          this.dealDamage(target, damage, isCrit);
        }
      }
    });
  }

  dealDamage(target, damage, isCrit) {
    if (target.hp <= 0) return;
    target.hp = Math.max(0, target.hp - damage);
    this.addFloater(target.x, target.y - 16, `${isCrit ? 'CRIT ' : ''}-${damage}`, isCrit ? '#ffd700' : (target.side === 'player' ? '#f87171' : '#ffffff'), isCrit);
    if (target.hp <= 0) this.spawnVfx('ring', target.x, target.y, '#ef4444', 0.4);
  }

  update(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt; p.x += (p.tx - p.x) * Math.min(1, dt * 14); p.y += (p.ty - p.y) * Math.min(1, dt * 14);
      if (p.life <= 0) { if (p.onHit) p.onHit(); this.projectiles.splice(i, 1); }
    }
    for (let i = this.vfxEffects.length - 1; i >= 0; i--) {
      this.vfxEffects[i].life -= dt;
      if (this.vfxEffects[i].life <= 0) this.vfxEffects.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].life -= dt; this.floaters[i].y -= dt * 18;
      if (this.floaters[i].life <= 0) this.floaters.splice(i, 1);
    }
    if (this.phase === 'setup') {
      this.setupTimer -= dt;
      if (this.setupTimer <= 0) { this.setupTimer = 0; this.startBattle(); }
      return;
    }
    if (this.phase !== 'battle') return;
    const aliveP = this.playerUnits.filter(u => u.hp > 0), aliveE = this.enemyUnits.filter(u => u.hp > 0);
    if (aliveP.length === 0 || aliveE.length === 0) { this.finishMatch(aliveP.length > 0); return; }
    for (const u of this.playerUnits) this.stepUnit(u, this.playerUnits, this.enemyUnits, dt);
    for (const u of this.enemyUnits) this.stepUnit(u, this.enemyUnits, this.playerUnits, dt);
  }

  finishMatch(won) {
    if (this.phase === 'finished') return;
    this.phase = 'finished';
    const enemyPower = this.enemyUnits.reduce((s, u) => s + u.cp, 0);
    if (won) {
      const adena = Math.max(500, Math.round(enemyPower * 1.5));
      const spEach = Math.max(50, Math.round((enemyPower * 0.25) / Math.max(1, this.playerUnits.length)));
      this.state.adena = (this.state.adena || 0) + adena;
      this.state.pvpRating = (this.state.pvpRating || 1000) + 25;
      this.state.pvpWins = (this.state.pvpWins || 0) + 1;
      for (const u of this.playerUnits) if (u.heroRef) grantExpForHero(this.state, u.heroRef, 0, spEach);
      this.result = { won: true, adena, spEach, rating: this.state.pvpRating };
    } else {
      this.state.pvpRating = Math.max(0, (this.state.pvpRating || 1000) - 15);
      this.state.pvpLosses = (this.state.pvpLosses || 0) + 1;
      const losses = [];
      for (const u of this.playerUnits) if (u.heroRef) losses.push({ name: u.name, lost: applyDeathPenalty(this.state, u.heroRef), lvl: u.heroRef.level });
      this.result = { won: false, rating: this.state.pvpRating, losses };
    }
    this.onMatchEnd(this.result);
  }

  render() {
    const dpr = Math.min(3, Math.max(2, Math.round(window.devicePixelRatio || 2)));
    const rect = this.canvas.getBoundingClientRect();
    const logW = 360;
    const logH = rect.height > 80 ? Math.round((rect.height / Math.max(1, rect.width)) * logW) : 360;
    if (this._dpr !== dpr || this.canvas.width !== logW * dpr || this.canvas.height !== logH * dpr) {
      this._dpr = dpr;
      this.canvas.width = logW * dpr;
      this.canvas.height = logH * dpr;
    }
    const ctx = this.ctx, w = logW, h = logH;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#111625'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(10, 14, 24, 0.85)'; ctx.fillRect(0, 0, w, 18);
    ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#fbbf24';
    const oppTag = this.isRealOpponent ? `vs ${this.opponentName} [${this.opponentRating}]` : `vs ${this.opponentName}`; const topTitle = this.phase === 'setup' ? `РАССТАНОВКА ${Math.ceil(this.setupTimer)}с · ${oppTag}` : (this.phase === 'battle' ? `ПвП БОЙ · ${oppTag}` : `ФИНАЛ · ${oppTag}`); ctx.fillText(topTitle, Math.round(w / 2), 13);

    if (this.phase === 'setup') {
      const { midY } = this.getFieldBounds();
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 196, 81, 0.28)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(12, midY); ctx.lineTo(w - 12, midY); ctx.stroke();
      ctx.restore();
    }

    const allUnits = [...this.enemyUnits, ...this.playerUnits].sort((a, b) => a.y - b.y);
    for (const u of allUnits) {
      const lungeY = u.lunge > 0 ? Math.sin(u.lunge * Math.PI) * 14 * (u.side === 'player' ? -1 : 1) : 0;
      const ux = Math.round(u.x), uy = Math.round(u.y + lungeY);
      ctx.fillStyle = u.side === 'enemy' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.ellipse(ux, uy + 15, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill();

      const spr = this.assets.get(u.hp <= 0 ? 'hero_sit' : ('hero_' + (u.anim || 'idle'))) || this.assets.get('hero_idle');
      if (spr) {
        ctx.save();
        if (u.hp <= 0) ctx.globalAlpha = 0.4;
        if (u.side === 'enemy') { ctx.filter = 'hue-rotate(155deg) saturate(1.85) brightness(0.95)'; ctx.translate(ux, uy); ctx.scale(-1, 1); ctx.drawImage(spr, -21, -21, 42, 42); }
        else ctx.drawImage(spr, ux - 21, uy - 21, 42, 42);
        ctx.restore();
      }

      const bw = 28, bx = Math.round(ux - bw / 2), by = Math.round(uy - 24);
      ctx.fillStyle = '#090d16'; ctx.fillRect(bx, by, bw, 2.5);
      ctx.fillStyle = u.side === 'player' ? '#4ade80' : '#ef4444'; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, u.hp / Math.max(1, u.maxHp))), 2.5);
      ctx.fillStyle = '#090d16'; ctx.fillRect(bx, by + 3, bw, 2);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(bx, by + 3, Math.round(bw * Math.max(0, u.mp / Math.max(1, u.maxMp))), 2);

      if (u.stunTimer > 0) { ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#facc15'; ctx.fillText('STUN', ux, by - 2); }

      const sx = Math.max(4, Math.round(ux - 56)), sy = Math.round(uy - 17);
      ctx.font = '600 6.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'left';
      const crispRow = (label, val, valColor, dy) => {
        const yy = Math.round(sy + dy);
        const full = `${label}: ${val}`;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
        ctx.fillText(full, sx + 0.8, yy + 0.8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`${label}: `, sx, yy);
        const lw = ctx.measureText(`${label}: `).width;
        ctx.fillStyle = valColor;
        ctx.fillText(String(val), sx + lw, yy);
      };
      crispRow('Lv', u.level, '#fde047', 0);
      crispRow('P.Atk', u.pAtk, '#ffffff', 7);
      crispRow('M.Atk', u.mAtk, '#e2e8f0', 14);
      crispRow('P.Def', u.pDef, '#7dd3fc', 21);
      crispRow('M.Def', u.mDef, '#7dd3fc', 28);
      crispRow('Crit', u.critRate, '#5eead4', 35);
    }

    for (const v of this.vfxEffects) {
      const t = 1 - v.life / v.maxLife;
      ctx.save(); ctx.strokeStyle = v.color; ctx.globalAlpha = Math.max(0, 1 - t); ctx.lineWidth = 2.5;
      ctx.beginPath(); if (v.type === 'slash') ctx.arc(v.x, v.y, 18, -0.5, 1.2); else ctx.arc(v.x, v.y, 10 + t * 26, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const p of this.projectiles) { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); }
    for (const f of this.floaters) { ctx.font = f.big ? 'bold 11px monospace' : 'bold 9.5px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(f.text, Math.round(f.x + 1), Math.round(f.y + 1)); ctx.fillStyle = f.color; ctx.fillText(f.text, Math.round(f.x), Math.round(f.y)); }
    ctx.restore();
  }
}
