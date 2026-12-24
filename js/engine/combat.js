import { ITEMS } from '../config/items.js?v=43';
import { SKILLS, getSkillPower } from '../config/skills.js?v=43';
import { ZONES } from '../config/zones.js?v=43';
import { calculateHeroStats, computeDamage } from '../config/stats.js?v=43';
import { pushLog, getItemCount, removeItem, addItem, grantExp, getPetStats, applyDeathPenalty } from './state.js?v=43';

export function getMobLevelRelation(heroLvl, mobLvl) {
  const diff = mobLvl - heroLvl;
  if (diff <= -9) return { color: '#3b82f6', expMult: 0.12, dropMult: 0.25, missChance: 0.0, atkMult: 0.85, tag: 'Слабый' };
  if (diff <= -6) return { color: '#38bdf8', expMult: 0.45, dropMult: 0.55, missChance: 0.0, atkMult: 0.9, tag: 'Ниже' };
  if (diff <= -3) return { color: '#4ade80', expMult: 0.80, dropMult: 0.90, missChance: 0.0, atkMult: 0.95, tag: 'Комфорт' };
  if (diff <= 2)  return { color: '#f8fafc', expMult: 1.00, dropMult: 1.00, missChance: 0.02, atkMult: 1.0, tag: 'Норма' };
  if (diff <= 4)  return { color: '#facc15', expMult: 1.20, dropMult: 1.15, missChance: 0.14, atkMult: 1.15, tag: 'Опасно' };
  if (diff <= 6)  return { color: '#f472b6', expMult: 1.45, dropMult: 1.30, missChance: 0.28, atkMult: 1.35, tag: 'Тяжело' };
  return { color: '#ef4444', expMult: 1.75, dropMult: 1.50, missChance: 0.48, atkMult: 1.65, tag: 'Смертельно' };
}

export class CombatEngine {
  constructor(canvas, assets, state, onEvent = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.state = state;
    this.onEvent = onEvent;

    this.baseHeroX = 155;
    this.baseHeroY = 142;
    this.heroX = this.baseHeroX;
    this.heroY = this.baseHeroY;
    this.heroAnim = 'idle';
    this.animTimer = 0;
    this.lungeProgress = 0;
    this.castInfo = null;
    this.shakeTimer = 0;
    this.shakePower = 0;

    this.petX = 125;
    this.golemAtkCd = 0;
    this.petY = 154;

    this.mobs = [];
    this.isDead = false;
    this.respawnTimer = 0.5;

    this.attackCd = 0;
    this.skillCds = {};
    this.projectiles = [];
    this.vfxEffects = [];
    this.floaters = [];
    this.groundLoot = Array.isArray(state.groundLoot) ? state.groundLoot : [];

    this.canvas.addEventListener('pointerdown', (e) => this.handleCanvasClick(e));
  }

  get mob() {
    return this.mobs[0] || null;
  }

  getZone() {
    return ZONES.find(z => z.id === this.state.zoneId) || ZONES[0];
  }

  reviveInVillage() {
    const stats = calculateHeroStats(this.state, ITEMS);
    this.isDead = false;
    this.state.hp = Math.max(1, Math.floor(stats.maxHp * 0.35));
    this.state.mp = Math.max(1, Math.floor(stats.maxMp * 0.35));
    this.state.isSitting = true;
    this.mobs = [];
    this.respawnTimer = 1.2;
    this.addFloater(this.heroX, this.heroY - 34, 'В город (Отдых)', '#38bdf8');
    pushLog(this.state, 'damage', 'Воскрешение в городе: герой восстанавливает силы.');
  }

  resetZone(keepLoot = false) {
    this.mobs = [];
    this.projectiles = [];
    this.vfxEffects = [];
    if (!keepLoot) {
      this.groundLoot = [];
      this.state.groundLoot = this.groundLoot;
    }
    this.respawnTimer = 0.25;
  }

  triggerShake(power = 3, duration = 0.16) {
    this.shakePower = power;
    this.shakeTimer = duration;
  }

  spawnVfx(type, x, y, color = '#fbbf24', duration = 0.35, extra = {}) {
    this.vfxEffects.push({ type, x, y, color, life: duration, maxLife: duration, ...extra });
  }

  summonPet() {
    const pet = this.state.pet;
    if (pet.activeTimer > 0 || pet.cdTimer > 0) return false;
    const pStats = getPetStats(pet.level);
    pet.activeTimer = pStats.duration;
    pet.cdTimer = 0;
    this.petX = this.heroX - 28;
    this.petY = this.heroY + 12;
    this.spawnVfx('ring', this.petX, this.petY, '#2dd4bf', 0.45);
    this.addFloater(this.heroX, this.heroY - 34, `Питомец (${pStats.durationMins} мин)!`, '#2dd4bf');
    pushLog(this.state, 'drop', `Призван питомец-сборщик (Lv.${pet.level}) на ${pStats.durationMins} мин.`);
    return true;
  }

  spawnBoss() {
    const zone = this.getZone();
    if (!zone.boss) return false;
    this.mobs = [{
      ...zone.boss,
      isBoss: true,
      hp: zone.boss.maxHp,
      spoiled: false,
      hitFlash: 0,
      x: 325,
      y: 138,
      attackCd: 1.0,
      slotOffsetY: 0
    }];
    this.triggerShake(4, 0.25);
    this.spawnVfx('ring', 325, 138, '#ef4444', 0.6);
    this.addFloater(180, 75, `RAID BOSS: ${zone.boss.name}!`, '#ef4444', true);
    pushLog(this.state, 'damage', `★ Появился Босс: ${zone.boss.name} (Lv.${zone.boss.lvl})!`);
    return true;
  }

  handleCanvasClick(e) {
    if (this.groundLoot.length === 0) return;
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;

    let pickedAny = false;
    for (let i = this.groundLoot.length - 1; i >= 0; i--) {
      const item = this.groundLoot[i];
      if (Math.hypot(item.x - cx, item.y - cy) <= 44) {
        this.collectLootItem(i);
        pickedAny = true;
      }
    }

    if (!pickedAny && this.groundLoot.length > 0) {
      let bestIdx = -1;
      let bestDist = 85;
      this.groundLoot.forEach((it, idx) => {
        const d = Math.hypot(it.x - cx, it.y - cy);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      if (bestIdx !== -1) this.collectLootItem(bestIdx);
    }
  }

  collectLootItem(idx) {
    const item = this.groundLoot[idx];
    if (!item) return;
    this.groundLoot.splice(idx, 1);

    if (item.kind === 'adena') {
      this.state.adena += item.count;
      this.addFloater(item.x, item.y - 10, `+${item.count} Adena`, '#ffd700');
      pushLog(this.state, 'drop', `Подобрано: ${item.count} Adena`);
    } else {
      addItem(this.state, item.itemId, item.count);
      const name = ITEMS[item.itemId]?.name || item.itemId;
      const prefix = item.isSpoil ? '[Spoil] ' : '';
      this.addFloater(item.x, item.y - 10, `+${name} x${item.count}`, item.isSpoil ? '#2dd4bf' : '#4ade80');
      pushLog(this.state, item.isSpoil ? 'spoil' : 'drop', `Подобрано: ${prefix}${name} x${item.count}`);
    }
    this.onEvent('loot');
  }

  spawnMob() {
    const zone = this.getZone();
    const count = zone.packSize || 1;
    const offsets = [0, -34, 34, -18];
    this.mobs = [];
    for (let i = 0; i < count; i++) {
      const tpl = zone.mobs[Math.floor(Math.random() * zone.mobs.length)];
      const fromRight = i === 0 ? true : Math.random() > 0.25;
      this.mobs.push({
        ...tpl,
        hp: tpl.maxHp,
        spoiled: false,
        hitFlash: 0,
        x: fromRight ? 332 + i * 12 : 24,
        y: 138 + (offsets[i] || 0),
        attackCd: 0.9 + i * 0.35,
        slotOffsetY: offsets[i] || 0
      });
    }
  }

  addFloater(x, y, text, color = '#fff', big = false) {
    this.floaters.push({ x, y, text, color, big, life: 1.15 });
  }

  dropToGround(x, y, payload) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 14 + Math.random() * 24;
    const gx = Math.max(24, Math.min(336, x + Math.cos(angle) * dist));
    const gy = Math.max(68, Math.min(212, y + Math.sin(angle) * dist));
    this.groundLoot.push({
      ...payload,
      x: gx,
      y: gy,
      bounce: 1.0,
      ttl: 999999
    });
  }

  consumeShot(isMagic) {
    if (isMagic) {
      if (this.state.autoSps && getItemCount(this.state, 'sps_ng') > 0) {
        removeItem(this.state, 'sps_ng', 1);
        this.spawnVfx('shot', this.heroX, this.heroY, '#38bdf8', 0.32);
        return true;
      }
      return false;
    } else {
      if (this.state.autoSs && getItemCount(this.state, 'ss_ng') > 0) {
        removeItem(this.state, 'ss_ng', 1);
        this.spawnVfx('shot', this.heroX, this.heroY, '#fbbf24', 0.32);
        return true;
      }
      return false;
    }
  }

  update(dt) {
    if (this.isDead) {
      this.updateEffects(dt);
      return;
    }
    const stats = calculateHeroStats(this.state, ITEMS);
    if (this.castInfo) {
      this.castInfo.time -= dt;
      if (this.castInfo.time <= 0) this.castInfo = null;
    }
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.lungeProgress > 0) this.lungeProgress = Math.max(0, this.lungeProgress - dt * 4.5);

    for (const k of Object.keys(this.skillCds)) {
      if (this.skillCds[k] > 0) this.skillCds[k] = Math.max(0, this.skillCds[k] - dt);
    }
    if (Array.isArray(this.state.buffs)) {
      this.state.buffs = this.state.buffs
        .map(b => ({ ...b, remaining: b.remaining - dt }))
        .filter(b => b.remaining > 0);
    }

    const sitMult = this.state.isSitting ? 3.2 : 1.0;
    this.state.hp = Math.min(stats.maxHp, this.state.hp + stats.hpRegen * sitMult * dt);
    this.state.mp = Math.min(stats.maxMp, this.state.mp + stats.mpRegen * sitMult * dt);

    // Питомец-сборщик
    const pet = this.state.pet;
    if (pet.activeTimer > 0) {
      pet.activeTimer = Math.max(0, pet.activeTimer - dt);
      const pStats = getPetStats(pet.level);
      if (this.groundLoot.length > 0) {
        const target = this.groundLoot[0];
        const pdx = target.x - this.petX;
        const pdy = target.y - this.petY;
        const pd = Math.hypot(pdx, pdy);
        if (pd > 12) {
          this.petX += (pdx / pd) * pStats.speed * dt;
          this.petY += (pdy / pd) * pStats.speed * dt;
        } else {
          this.collectLootItem(0);
        }
      } else {
        const homeX = this.baseHeroX - 28;
        const homeY = this.baseHeroY + 12;
        const hd = Math.hypot(homeX - this.petX, homeY - this.petY);
        if (hd > 4) {
          this.petX += ((homeX - this.petX) / hd) * 70 * dt;
          this.petY += ((homeY - this.petY) / hd) * 70 * dt;
        }
      }
      if (pet.activeTimer === 0) {
        pet.cdTimer = pStats.cooldown;
        pushLog(this.state, 'drop', `Питомец устал и ушёл на отдых (${pStats.cooldownHours} ч.).`);
      }
    } else if (pet.cdTimer > 0) {
      pet.cdTimer = Math.max(0, pet.cdTimer - dt);
    }

    if (this.state.isSitting) {
      this.heroAnim = 'sit';
      if (this.state.hp >= stats.maxHp * 0.92 && this.state.mp >= stats.maxMp * 0.85) {
        this.state.isSitting = false;
      }
      this.updateEffects(dt);
      return;
    }

    // Авто-лечение (Battle Heal)
    const healSkill = SKILLS.battle_heal;
    const healLvl = this.state.skills.battle_heal || 0;
    if (
      healLvl > 0 &&
      this.state.enabledSkills.battle_heal &&
      (this.skillCds.battle_heal || 0) <= 0 &&
      this.state.hp < stats.maxHp * 0.55 &&
      this.state.mp >= healSkill.mpCost
    ) {
      this.state.mp -= healSkill.mpCost;
      this.skillCds.battle_heal = healSkill.cooldown;
      const healAmt = Math.floor(getSkillPower(healSkill, healLvl) + stats.mAtk * 0.6);
      this.state.hp = Math.min(stats.maxHp, this.state.hp + healAmt);
      this.heroAnim = 'cast';
      this.animTimer = 0.4;
      this.castInfo = { name: healSkill.name, time: 0.4, max: 0.4, isMagic: true };
      this.spawnVfx('ring', this.heroX, this.heroY, '#4ade80', 0.45);
      this.addFloater(this.heroX, this.heroY - 30, `+${healAmt} HP`, '#4ade80', true);
      pushLog(this.state, 'damage', `Battle Heal Lv.${healLvl}: +${healAmt} HP`);
    }

    const classBuffs = [
      { id: 'vicious_stance', color: '#f5c451', build: (lvl) => ({ stats: { critRate: 25 + lvl * 8, critDmg: 0.25 + lvl * 0.05 } }) },
      { id: 'empower', color: '#38bdf8', build: (lvl) => ({ mult: { mAtk: 1.15 + (lvl - 1) * 0.04 }, stats: { mpRegen: 2 + lvl } }) },
      { id: 'summon_golem', color: '#fb923c', build: (lvl) => ({ mult: { pAtk: 1.20 + (lvl - 1) * 0.04, pDef: 1.15 + (lvl - 1) * 0.03 } }) }
    ];
    for (const cbDef of classBuffs) {
      const sk = SKILLS[cbDef.id];
      const lvl = this.state.skills[cbDef.id] || 0;
      const active = (this.state.buffs || []).some(b => b.id === cbDef.id);
      if (sk && lvl > 0 && this.state.enabledSkills[cbDef.id] && !active && (this.skillCds[cbDef.id] || 0) <= 0 && this.state.mp >= sk.mpCost) {
        this.state.mp -= sk.mpCost;
        this.skillCds[cbDef.id] = sk.cooldown;
        this.state.buffs.push({ id: cbDef.id, name: sk.name + ' Lv.' + lvl, remaining: sk.duration, ...cbDef.build(lvl) });
        this.heroAnim = 'cast';
        this.animTimer = 0.42;
        this.castInfo = { name: sk.name, time: 0.42, max: 0.42, isMagic: !!sk.isMagic };
        this.spawnVfx('ring', this.heroX, this.heroY, cbDef.color, 0.45);
        this.addFloater(this.heroX, this.heroY - 32, sk.name + ' Lv.' + lvl + '!', cbDef.color);
        pushLog(this.state, 'damage', 'Бафф: ' + sk.name + ' Lv.' + lvl);
        break;
      }
    }

    // Спавн пачки мобов
    if (this.mobs.length === 0) {
      this.heroAnim = 'idle';
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) this.spawnMob();
      this.updateEffects(dt);
      return;
    }

    if (this.animTimer > 0) this.animTimer -= dt;
    else this.heroAnim = 'idle';

    // Боевой Механический Голем Крафтера (атакует мобов на арене!)
    const golemBuff = (this.state.buffs || []).find(b => b.id === 'summon_golem');
    if (golemBuff && this.mob) {
      this.golemAtkCd -= dt;
      if (this.golemAtkCd <= 0) {
        const gLvl = this.state.skills?.summon_golem || 1;
        this.golemAtkCd = 1.45;
        const gDmg = Math.max(4, Math.floor((stats.pAtk * (0.45 + gLvl * 0.1)) - this.mob.pDef * 0.35));
        this.spawnVfx('slash', this.mob.x, this.mob.y - 6, '#fb923c', 0.25, { flip: false, big: true });
        this.applyDamageToSpecificMob(this.mob, gDmg, false, false, false, 'Mechanic Golem');
      }
    }

    // Движение всей пачки мобов и их атаки по герою
    for (let i = 0; i < this.mobs.length; i++) {
      const m = this.mobs[i];
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      if (m.stunTimer > 0) { m.stunTimer = Math.max(0, m.stunTimer - dt); continue; }

      const targetY = this.baseHeroY + (m.slotOffsetY || 0) * 0.65;
      const dx = this.baseHeroX - m.x;
      const dy = targetY - m.y;
      const dist = Math.hypot(dx, dy);
      const stopDist = m.isBoss ? 50 : 42;

      if (dist > stopDist) {
        const move = Math.min(dist - stopDist, (m.isBoss ? 68 : 88) * dt);
        m.x += (dx / dist) * move;
        m.y += (dy / dist) * move;
      } else {
        m.attackCd -= dt;
        if (m.attackCd <= 0) {
          const rel = getMobLevelRelation(this.state.level, m.lvl);
          m.attackCd = 280 / Math.max(120, m.atkSpd || 260);
          const { damage, isCrit } = computeDamage({
            atk: Math.round(m.pAtk * rel.atkMult),
            def: stats.pDef,
            isMagic: false,
            critRate: m.isBoss ? 55 : 30,
            critDmg: m.isBoss ? 2.0 : 1.8,
            useShot: false
          });
          this.state.hp = Math.max(0, this.state.hp - damage);
          this.spawnVfx('slash', this.heroX, this.heroY - 6, '#ef4444', 0.22, { flip: m.x < this.heroX });
          this.addFloater(this.heroX, this.heroY - 24, `-${damage}`, isCrit ? '#ff4d4d' : '#f87171', isCrit);
          pushLog(this.state, 'damage', `${m.name} нанёс ${damage} урона${isCrit ? ' (CRIT!)' : ''}`);

          if (this.state.hp <= 0) {
            this.state.hp = 0;
            this.isDead = true;
            this.heroAnim = 'sit';
            this.mobs = [];
            const penalty = applyDeathPenalty(this.state);
            this.triggerShake(5, 0.3);
            this.addFloater(this.heroX, this.heroY - 36, 'ВЫ ПОГИБЛИ! -' + penalty + ' EXP', '#ef4444', true);
            this.onEvent('hero_dead', { penalty, killer: m.name });
            this.updateEffects(dt);
            return;
          }
        }
      }
    }

    // Герой бьёт первую цель в пачке
    const target = this.mob;
    if (target) {
      const dist = Math.hypot(this.baseHeroX - target.x, this.baseHeroY - target.y);
      if (dist <= stats.attackRange + 14) {
        const spoilLvl = this.state.skills?.spoil || 0;
        const spoilOn = this.state.enabledSkills?.spoil !== false;
        if (spoilLvl > 0 && spoilOn && (this.skillCds.spoil || 0) <= 0 && !target.spoiled && target.spoil && this.state.mp >= 6) {
          this.state.mp -= 6;
          this.skillCds.spoil = SKILLS.spoil?.cooldown || 2.0;
          const rel = getMobLevelRelation(this.state.level, target.lvl);
          const baseChance = Math.min(0.96, (0.52 + spoilLvl * 0.08) * Math.min(1.1, rel.dropMult + 0.1));
          if (Math.random() < baseChance) {
            target.spoiled = true;
            this.spawnVfx('ring', target.x, target.y, '#2dd4bf', 0.42);
            this.addFloater(target.x, target.y - 34, 'SPOILED!', '#2dd4bf', true);
            pushLog(this.state, 'spoil', 'Spoil сработал на ' + target.name + '!');
          } else {
            target.spoiled = 'tried';
            this.addFloater(target.x, target.y - 28, 'Spoil fail', '#8b95ab');
            pushLog(this.state, 'spoil', 'Spoil не прошёл (' + target.name + ').');
          }
        }

        this.attackCd -= dt;
        if (this.attackCd <= 0) {
          this.performHeroAction(stats);
        }
      }
    }

    this.updateEffects(dt);
  }

  performHeroAction(stats) {
    const target = this.mob;
    if (!target) return;
    const isMage = stats.weaponKind === 'magic' || this.state.classId === 'mystic';
    const rel = getMobLevelRelation(this.state.level, target.lvl);
    const ids = this.mobs.length > 1
      ? ['whirlwind', 'wild_sweep', 'blaze', 'stun_attack', 'power_strike', 'wind_strike']
      : ['blaze', 'stun_attack', 'power_strike', 'wind_strike', 'whirlwind', 'wild_sweep'];

    let picked = null;
    for (const sid of ids) {
      const sk = SKILLS[sid];
      const lvl = this.state.skills[sid] || 0;
      if (sk && sk.classes.includes(this.state.classId) && lvl > 0 && this.state.enabledSkills[sid] && (this.skillCds[sid] || 0) <= 0 && this.state.mp >= sk.mpCost) {
        picked = { sk, lvl };
        break;
      }
    }

    if (picked) {
      const { sk: skill, lvl: skLvl } = picked;
      this.state.mp -= skill.mpCost;
      this.skillCds[skill.id] = skill.cooldown;
      const useShot = this.consumeShot(skill.isMagic);
      const power = getSkillPower(skill, skLvl);
      this.heroAnim = skill.isMagic ? 'cast' : 'attack';
      this.animTimer = 0.42;
      if (!skill.isMagic) this.lungeProgress = 1.0;
      this.castInfo = { name: skill.name, time: 0.42, max: 0.42, isMagic: !!skill.isMagic };
      this.attackCd = skill.isMagic ? 340 / stats.castSpd : 310 / stats.atkSpd;
      const label = skill.name + ' Lv.' + skLvl;

      if (skill.type === 'aoe') {
        this.spawnVfx('ring', this.heroX, this.heroY, '#fbbf24', 0.42);
        for (const m of [...this.mobs]) {
          const { damage, isCrit } = computeDamage({ atk: stats.pAtk, def: m.pDef, isMagic: false, critRate: stats.critRate, critDmg: stats.critDmg, useShot, skillPower: power });
          this.spawnVfx('slash', m.x, m.y - 8, '#f5c451', 0.28, { flip: m.x < this.heroX, big: true });
          this.applyDamageToSpecificMob(m, damage, isCrit, useShot, false, label);
        }
        return;
      }

      const { damage, isCrit } = computeDamage({ atk: skill.isMagic ? stats.mAtk : stats.pAtk, def: skill.isMagic ? target.mDef : target.pDef, isMagic: skill.isMagic, critRate: stats.critRate, critDmg: stats.critDmg, useShot, skillPower: power });
      if (skill.id === 'stun_attack' && !target.isBoss && Math.random() < 0.72) {
        target.stunTimer = 2.5;
        this.addFloater(target.x, target.y - 38, 'STUNNED!', '#fbbf24', true);
      }
      if (skill.projectile) {
        const pCol = skill.id === 'blaze' ? '#f97316' : '#38bdf8';
        this.spawnVfx('ring', this.heroX, this.heroY, pCol, 0.35);
        this.projectiles.push({ x: this.heroX, y: this.heroY - 8, tx: target.x, ty: target.y - 8, color: pCol, life: 0.24, onHit: () => this.applyDamageToSpecificMob(target, damage, isCrit, useShot, skill.isMagic, label) });
      } else {
        this.spawnVfx('slash', target.x, target.y - 8, '#f5c451', 0.28, { flip: target.x < this.heroX, big: true });
        this.applyDamageToSpecificMob(target, damage, isCrit, useShot, skill.isMagic, label);
      }
      return;
    }

    if (!isMage && Math.random() < rel.missChance) {
      this.heroAnim = 'attack';
      this.animTimer = 0.28;
      this.lungeProgress = 0.85;
      this.attackCd = 300 / stats.atkSpd;
      this.addFloater(target.x, target.y - 24, 'MISS!', '#94a3b8');
      pushLog(this.state, 'damage', `Промах по ${target.name} (высокий уровень моба)`);
      return;
    }

    const useShot = this.consumeShot(isMage);
    const { damage, isCrit } = computeDamage({
      atk: isMage ? stats.mAtk : stats.pAtk,
      def: isMage ? target.mDef : target.pDef,
      isMagic: isMage,
      critRate: stats.critRate,
      critDmg: stats.critDmg,
      useShot
    });

    this.heroAnim = isMage ? 'cast' : 'attack';
    this.animTimer = 0.3;
    this.attackCd = isMage ? 350 / stats.castSpd : 300 / stats.atkSpd;

    if (stats.projectileSprite || isMage) {
      this.projectiles.push({
        x: this.heroX, y: this.heroY - 8,
        tx: target.x, ty: target.y - 8,
        color: isMage ? (useShot ? '#38bdf8' : '#a855f7') : (useShot ? '#fbbf24' : '#e2e8f0'),
        isArrow: !isMage,
        life: 0.22,
        onHit: () => this.applyDamageToMob(damage, isCrit, useShot, isMage, 'Атака')
      });
    } else {
      this.lungeProgress = 1.0;
      this.spawnVfx('slash', target.x, target.y - 8, useShot ? '#fbbf24' : '#e2e8f0', 0.24, { flip: target.x < this.heroX, big: useShot });
      this.applyDamageToMob(damage, isCrit, useShot, isMage, 'Атака');
    }
  }

  applyDamageToMob(damage, isCrit, useShot, isMagic, sourceName = 'Атака') {
    if (this.mob) this.applyDamageToSpecificMob(this.mob, damage, isCrit, useShot, isMagic, sourceName);
  }

  applyDamageToSpecificMob(target, damage, isCrit, useShot, isMagic, sourceName = 'Атака') {
    if (!target || target.hp <= 0 || !this.mobs.includes(target)) return;
    target.hp -= damage;
    target.hitFlash = 0.14;
    if (isCrit) this.triggerShake(3.5, 0.18);

    const col = isCrit ? '#ffd700' : (useShot ? (isMagic ? '#38bdf8' : '#fbbf24') : '#ffffff');
    this.addFloater(target.x, target.y - 22, `${isCrit ? 'CRIT ' : ''}${damage}`, col, isCrit);
    pushLog(
      this.state,
      'damage',
      `${sourceName}${useShot ? ' [Shot]' : ''}: ${damage} по ${target.name}${isCrit ? ' (CRIT!)' : ''}`
    );

    if (target.hp <= 0) {
      this.handleMobDeath(target);
    }
  }

  handleMobDeath(mob) {
    const mx = mob.x;
    const my = mob.y;
    const rel = getMobLevelRelation(this.state.level, mob.lvl);
    this.mobs = this.mobs.filter(m => m !== mob);
    if (this.mobs.length === 0) {
      this.respawnTimer = 0.85;
    }

    // Если побеждён сюжетный босс города
    if (mob.isBoss) {
      if (!Array.isArray(this.state.defeatedBosses)) this.state.defeatedBosses = [];
      if (!this.state.defeatedBosses.includes(mob.id)) {
        this.state.defeatedBosses.push(mob.id);
      }
      this.triggerShake(5, 0.35);
      this.spawnVfx('ring', mx, my, '#fbbf24', 0.8);
      this.addFloater(180, 75, `BOSS ПОБЕЖДЁН! Открыто: ${mob.unlocksCity}`, '#fbbf24', true);
      pushLog(this.state, 'drop', `★ RAID BOSS ${mob.name} повержен! Открыта локация: ${mob.unlocksCity}!`);
      this.onEvent('boss_killed');
    }

    const adenaMult = mob.isBoss ? 1.0 : rel.dropMult;
    const adenaGain = Math.max(1, Math.floor((mob.adena.min + Math.random() * (mob.adena.max - mob.adena.min + 1)) * adenaMult));
    this.dropToGround(mx, my, {
      kind: 'adena',
      count: adenaGain,
      spriteKey: 'vfx_adena',
      label: `${adenaGain}a`
    });
    pushLog(this.state, 'drop', `${mob.name} повержен! Выпало: ${adenaGain} Adena`);

    const expGain = Math.max(1, Math.floor(mob.exp * (mob.isBoss ? 1.0 : rel.expMult)));
    const leveled = grantExp(this.state, expGain);
    this.addFloater(this.heroX, this.heroY - 34, `+${expGain} EXP`, '#4ade80', false);
    pushLog(this.state, 'damage', `Получено +${expGain} EXP за ${mob.name}`);
    if (leveled > 0) {
      this.spawnVfx('ring', this.heroX, this.heroY, '#fbbf24', 0.65);
      this.addFloater(this.heroX, this.heroY - 50, `LEVEL UP! Lv.${this.state.level}`, '#ffd700', true);
    }

    for (const d of (mob.drops || [])) {
      if (Math.random() < d.chance * (mob.isBoss ? 1.0 : rel.dropMult)) {
        const cnt = Math.floor(d.min + Math.random() * (d.max - d.min + 1));
        const name = ITEMS[d.itemId]?.name || d.itemId;
        this.dropToGround(mx, my, {
          kind: 'item',
          itemId: d.itemId,
          count: cnt,
          isSpoil: false,
          spriteKey: 'vfx_loot_bag',
          label: `${name} x${cnt}`
        });
        pushLog(this.state, 'drop', `Выпал трофей: ${name} x${cnt}`);
      }
    }

    const sweeperLvl = this.state.skills?.sweeper || 0;
    if (mob.spoiled === true && sweeperLvl > 0 && Array.isArray(mob.spoil)) {
      this.spawnVfx('ring', mx, my, '#2dd4bf', 0.5);
      this.addFloater(mx, my - 26, 'SWEEPER Lv.' + sweeperLvl + '!', '#2dd4bf', true);
      const yieldMult = 1 + (sweeperLvl - 1) * 0.22;
      for (const s of mob.spoil) {
        if (Math.random() < Math.min(0.98, s.chance * rel.dropMult)) {
          const cnt = Math.max(1, Math.round(Math.floor(s.min + Math.random() * (s.max - s.min + 1)) * yieldMult));
          const name = ITEMS[s.itemId]?.name || s.itemId;
          this.dropToGround(mx, my, {
            kind: 'item',
            itemId: s.itemId,
            count: cnt,
            isSpoil: true,
            spriteKey: 'vfx_loot_bag',
            label: `${name} x${cnt}`
          });
          pushLog(this.state, 'spoil', `[Sweeper] Вытянуто: ${name} x${cnt}`);
        }
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += (p.tx - p.x) * Math.min(1, dt * 16);
      p.y += (p.ty - p.y) * Math.min(1, dt * 16);
      if (p.life <= 0) {
        if (p.onHit) p.onHit();
        this.projectiles.splice(i, 1);
      }
    }
    for (let i = this.vfxEffects.length - 1; i >= 0; i--) {
      this.vfxEffects[i].life -= dt;
      if (this.vfxEffects[i].life <= 0) this.vfxEffects.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y -= 24 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    if (this.groundLoot.length > 80) {
      const first = this.groundLoot.shift();
      const same = this.groundLoot.find(g => g.kind === first.kind && g.itemId === first.itemId && g.isSpoil === first.isSpoil);
      if (same) same.count = (same.count || 1) + (first.count || 1);
      else this.groundLoot.unshift(first);
    }
    for (let i = this.groundLoot.length - 1; i >= 0; i--) {
      const g = this.groundLoot[i];
      if (g.bounce > 0) g.bounce = Math.max(0, g.bounce - dt * 3);
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const zone = this.getZone();

    ctx.save();
    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakePower * 2;
      const sy = (Math.random() - 0.5) * this.shakePower * 2;
      ctx.translate(sx, sy);
    }

    const tile = this.assets.get(zone.tile);
    if (tile) {
      for (let y = 0; y < h; y += 64) {
        for (let x = 0; x < w; x += 64) {
          ctx.drawImage(tile, x, y, 64, 64);
        }
      }
    } else {
      ctx.fillStyle = '#151c28';
      ctx.fillRect(0, 0, w, h);
    }

    const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.65);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(5,8,15,0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    let drawHeroX = this.baseHeroX;
    let drawHeroY = this.baseHeroY;
    if (this.mob && this.lungeProgress > 0) {
      const pull = Math.sin(this.lungeProgress * Math.PI) * 16;
      const ang = Math.atan2(this.mob.y - this.baseHeroY, this.mob.x - this.baseHeroX);
      drawHeroX += Math.cos(ang) * pull;
      drawHeroY += Math.sin(ang) * pull;
    }
    this.heroX = drawHeroX;
    this.heroY = drawHeroY;

    // Лут на земле
    for (const g of this.groundLoot) {
      const bob = Math.sin(g.bounce * Math.PI) * 8;
      const spr = this.assets.get(g.spriteKey);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(g.x, g.y + 8, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (spr) ctx.drawImage(spr, Math.round(g.x - 11), Math.round(g.y - 12 - bob), 22, 22);
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = g.isSpoil ? '#2dd4bf' : (g.kind === 'adena' ? '#fde047' : '#e2e8f0');
      ctx.fillText(g.label, g.x, g.y + 18);
    }

    // Питомец
    if (this.state.pet.activeTimer > 0) {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
      ctx.beginPath();
      ctx.ellipse(this.petX, this.petY + 12, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const petSpr = this.assets.get('mob_wolf');
      if (petSpr) ctx.drawImage(petSpr, Math.round(this.petX - 15), Math.round(this.petY - 16), 30, 30);
    }

    // Механический Голем Крафтера на арене
    const activeGolem = (this.state.buffs || []).find(b => b.id === 'summon_golem');
    if (activeGolem) {
      const gx = drawHeroX + 34;
      const gy = drawHeroY - 14 + Math.sin(performance.now() / 220) * 2;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.25)';
      ctx.beginPath();
      ctx.ellipse(gx, gy + 18, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const gSpr = this.assets.get('mob_golem');
      if (gSpr) ctx.drawImage(gSpr, Math.round(gx - 20), Math.round(gy - 20), 40, 40);
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fb923c';
      ctx.fillText('Golem (' + Math.ceil(activeGolem.remaining) + 'с)', gx, gy - 24);
    }

    // Герой
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(drawHeroX, drawHeroY + 20, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const heroSpr = this.assets.get('hero_' + this.heroAnim) || this.assets.get('hero_idle');
    if (heroSpr) {
      ctx.save();
      if (this.mob && this.mob.x < drawHeroX) {
        ctx.translate(Math.round(drawHeroX), Math.round(drawHeroY));
        ctx.scale(-1, 1);
        ctx.drawImage(heroSpr, -24, -24, 48, 48);
      } else {
        ctx.drawImage(heroSpr, Math.round(drawHeroX - 24), Math.round(drawHeroY - 24), 48, 48);
      }
      ctx.restore();
    }

    // Отрисовка всей пачки мобов
    const sortedMobs = [...this.mobs].sort((a, b) => a.y - b.y);
    for (const m of sortedMobs) {
      const rel = getMobLevelRelation(this.state.level, m.lvl);
      const scale = m.isBoss ? 1.35 : 1.0;
      const half = Math.round(24 * scale);

      ctx.fillStyle = m.isBoss ? 'rgba(239, 68, 68, 0.35)' : 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(m.x, m.y + Math.round(20 * scale), Math.round(16 * scale), 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const mobSprite = this.assets.get(m.sprite);
      if (mobSprite) {
        ctx.save();
        if (m.hitFlash > 0) ctx.filter = 'brightness(2.2)';
        if (m.x > drawHeroX) {
          ctx.translate(Math.round(m.x), Math.round(m.y));
          ctx.scale(-1, 1);
          ctx.drawImage(mobSprite, -half, -half, half * 2, half * 2);
        } else {
          ctx.drawImage(mobSprite, Math.round(m.x - half), Math.round(m.y - half), half * 2, half * 2);
        }
        ctx.restore();
      }

      ctx.font = m.isBoss ? 'bold 11px sans-serif' : 'bold 9.5px sans-serif';
      ctx.textAlign = 'center';
      const prefix = m.isBoss ? '★ BOSS ' : (m === this.mob && this.mobs.length > 1 ? '▶ ' : '');
      const title = prefix + 'Lv.' + m.lvl + ' ' + m.name + (m.spoiled === true ? ' [Spoil]' : '');
      ctx.fillStyle = '#000';
      ctx.fillText(title, m.x + 1, m.y - half - 11);
      ctx.fillStyle = m.isBoss ? '#fbbf24' : (m.spoiled === true ? '#2dd4bf' : rel.color);
      ctx.fillText(title, m.x, m.y - half - 12);

      const bw = m.isBoss ? 84 : 58;
      const pct = Math.max(0, m.hp / m.maxHp);
      ctx.fillStyle = '#090b10';
      ctx.fillRect(m.x - bw / 2, m.y - half - 8, bw, 5);
      ctx.fillStyle = m.isBoss ? '#f59e0b' : '#ef4444';
      ctx.fillRect(m.x - bw / 2 + 1, m.y - half - 7, (bw - 2) * pct, 3);
    }

    for (const p of this.projectiles) {
      ctx.save();
      ctx.fillStyle = p.color || '#38bdf8';
      ctx.shadowColor = p.color || '#38bdf8';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.isArrow ? 3 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const v of this.vfxEffects) {
      const t = 1 - v.life / v.maxLife;
      ctx.save();
      ctx.strokeStyle = v.color;
      ctx.shadowColor = v.color;
      ctx.shadowBlur = 10;
      ctx.globalAlpha = Math.max(0, 1 - t);
      if (v.type === 'slash') {
        ctx.lineWidth = v.big ? 4 : 2.5;
        ctx.beginPath();
        const startA = v.flip ? Math.PI * 0.65 : -Math.PI * 0.35;
        const endA = v.flip ? Math.PI * 1.35 : Math.PI * 0.35;
        ctx.arc(v.x, v.y, v.big ? 24 : 18, startA, endA);
        ctx.stroke();
      } else if (v.type === 'shot' || v.type === 'ring') {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 10 + t * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const f of this.floaters) {
      ctx.font = f.big ? 'bold 13px sans-serif' : 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }

    if (this.groundLoot.length > 0) {
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('Лут: ' + this.groundLoot.length + ' (тапни)', w - 8, h - 8);
    }

    ctx.restore();
  }
}
