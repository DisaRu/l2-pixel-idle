import { getCloudStatus, fetchArenaLeaderboard } from "../engine/cloud.js?v=42";
let cachedLadder = [];
let ladderFetchedAt = 0;
import { isArenaEligibleHero, getHeroArenaStats, calcHeroCombatPower, getSquadArenaPower } from '../engine/arena.js?v=42';
import { ITEMS } from '../config/items.js?v=42';
import { BASE_CLASSES, calculateHeroStats, getEnchantBonus, STAT_TRAIN_DEFS, getStatTrainBundle } from '../config/stats.js?v=42';
import { SKILLS, getSkillUpgradeCost, getSkillPower, getSkillEnchantInfo } from '../config/skills.js?v=42';
import { RECIPES } from '../config/recipes.js?v=42';
import { ZONES } from '../config/zones.js?v=42';
import {
  getItemCount, addItem, removeItem, getPetStats,
  findItemWearer, saveRootToActiveHero, getActiveHero
} from '../engine/state.js?v=42';

let activeLogSub = 'damage';
let equipSlotPicker = null;
let activeInvCat = 'all';
let activeCraftCat = 'all';
let activeCraftGrade = 'all';
let activeEnchantGrade = 'all';
let activeStatTrainMode = 'x1';

function equipItemOnActiveHero(state, uid, targetSlot = null) {
  const entry = state.inventory.find(i => i.uid === uid);
  if (!entry) return false;
  const def = ITEMS[entry.itemId];
  if (!def || !def.slot) return false;

  // Снимаем вещь со всех героев, если она где-то уже надета
  for (const h of (state.heroes || [])) {
    if (!h.equip) continue;
    for (const sl of Object.keys(h.equip)) {
      if (h.equip[sl] === uid) h.equip[sl] = null;
    }
  }
  if (state.equip) {
    for (const sl of Object.keys(state.equip)) {
      if (state.equip[sl] === uid) state.equip[sl] = null;
    }
  }

  let slot = targetSlot;
  if (!slot) {
    if (def.slot === 'earring') slot = !state.equip.earring1 ? 'earring1' : (!state.equip.earring2 ? 'earring2' : 'earring1');
    else if (def.slot === 'ring') slot = !state.equip.ring1 ? 'ring1' : (!state.equip.ring2 ? 'ring2' : 'ring1');
    else slot = def.slot;
  }
  state.equip[slot] = uid;
  saveRootToActiveHero(state);
  return true;
}

function itemLabel(itemId, enchant = 0) {
  const def = ITEMS[itemId];
  if (!def) return itemId;
  const ench = enchant > 0 ? ` +${enchant}` : '';
  return `<span class="grade-${def.grade || 'NG'}">${def.name}${ench}</span>`;
}

function formatItemDetails(def, enchant = 0) {
  if (!def) return '';
  if (def.type === 'weapon' || def.type === 'armor' || def.type === 'accessory' || def.type === 'jewelry') {
    const base = def.stats || {};
    const bon = getEnchantBonus(def, enchant);
    const merged = { ...base };
    for (const [k, v] of Object.entries(bon)) {
      if (v) merged[k] = (merged[k] || 0) + v;
    }
    const parts = [];
    if (merged.pAtk) parts.push(`P.Atk <b>${merged.pAtk}</b>`);
    if (merged.mAtk) parts.push(`M.Atk <b>${merged.mAtk}</b>`);
    if (merged.pDef) parts.push(`P.Def <b>${merged.pDef}</b>`);
    if (merged.mDef) parts.push(`M.Def <b>${merged.mDef}</b>`);
    if (merged.critRate) parts.push(`Crit <b>${merged.critRate}</b>`);
    if (merged.atkSpd) parts.push(`Atk.Spd <b>${merged.atkSpd > 0 ? '+' + merged.atkSpd : merged.atkSpd}</b>`);
    if (merged.castSpd) parts.push(`Cast <b>+${merged.castSpd}</b>`);
    if (merged.maxHp) parts.push(`HP <b>+${merged.maxHp}</b>`);
    if (merged.maxMp) parts.push(`MP <b>+${merged.maxMp}</b>`);
    if (merged.mpRegen) parts.push(`MP Reg <b>+${merged.mpRegen}</b>`);
    if (merged.speed) parts.push(`Spd <b>+${merged.speed}</b>`);
    const kindMap = { melee: 'Ближний', ranged: 'Дальний', magic: 'Магия' };
    if (def.weaponKind && kindMap[def.weaponKind]) parts.unshift(`<span style="color:#94a3b8;">[${kindMap[def.weaponKind]}]</span>`);
    return parts.join(' • ') || def.desc || '';
  }
  return def.desc || '';
}

function playEpicResultFx({ title, subtitle, itemDef, enchant = 0, mode = 'success', forgingText = 'Ковка...' }, onComplete) {
  document.querySelectorAll('.epic-fx-overlay').forEach(el => el.remove());
  const overlay = document.createElement('div');
  overlay.className = 'epic-fx-overlay';
  const iconHtml = itemDef && itemDef.iconUrl ? `<img src="${itemDef.iconUrl}" style="width:42px;height:42px;image-rendering:pixelated;margin:6px auto;display:block;">` : '';
  overlay.innerHTML = `<div class="epic-fx-card forging">
    <div class="epic-fx-rays"></div>
    <div style="position:relative;z-index:1;">
      <div style="font-size:11px;color:#38bdf8;letter-spacing:1px;text-transform:uppercase;font-weight:800;">⚒ ${forgingText}</div>
      ${iconHtml}
      <div style="font-size:12px;color:#e2e8f0;margin-top:4px;">${itemDef ? itemDef.name : ''}</div>
    </div>
  </div>`;
  document.body.appendChild(overlay);

  setTimeout(() => {
    if (onComplete) onComplete();
    const cardClass = mode === 'fail' ? 'fail' : (mode === 'masterwork' ? 'masterwork' : '');
    const titleColor = mode === 'fail' ? '#f87171' : (mode === 'masterwork' ? '#38bdf8' : '#fbbf24');
    const enchBadge = enchant > 0 ? ` <span style="color:#38bdf8;">+${enchant}</span>` : '';
    overlay.innerHTML = `<div class="epic-fx-card ${cardClass}">
      <div class="epic-fx-rays"></div>
      <div style="position:relative;z-index:1;">
        <div style="font-size:16px;font-weight:900;color:${titleColor};text-shadow:0 2px 10px rgba(0,0,0,0.85);">${title}</div>
        ${iconHtml}
        <div style="font-size:13px;font-weight:700;color:#fff;margin-top:2px;">${itemDef ? itemDef.name : ''}${enchBadge}</div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:5px;">${subtitle}</div>
        <div style="font-size:9.5px;color:#64748b;margin-top:10px;">Нажми, чтобы закрыть</div>
      </div>
    </div>`;
    const close = () => overlay.remove();
    overlay.onclick = close;
    setTimeout(close, 1900);
  }, 620);
}

export function renderTab(tabId, container, state, assets, callbacks) {
  if (callbacks && callbacks.pvpArena) {
    const arena = callbacks.pvpArena;
    const eligible = (state.heroes || []).filter(isArenaEligibleHero).slice(0, 10);
    const isSetup = arena.phase === 'setup';
    const placedCount = Object.keys(arena.placements).length;

    const unplaced = eligible.filter(h => !arena.placements[h.id]);
    if (unplaced.length > 0 && (!arena.selectedHeroId || arena.placements[arena.selectedHeroId])) {
      arena.selectedHeroId = unplaced[0].id;
    }
    const cards = unplaced.map(h => {
      const pos = arena.placements[h.id];
      const sel = arena.selectedHeroId === h.id;
      const cls = BASE_CLASSES[h.classId] || BASE_CLASSES.fighter;
      const st = getHeroArenaStats(state, h);
      const cp = calcHeroCombatPower(state, h);
      const posTxt = pos ? 'На поле' : 'В запасе';
      return `<div class="pvp-card" data-hid="${h.id}" style="background:${sel ? '#1e293b' : 'var(--panel-alt)'};border:1px solid ${sel ? '#38bdf8' : (pos ? '#4ade80' : 'var(--border-dim)')};border-radius:7px;padding:6px;cursor:pointer;display:flex;flex-direction:column;gap:2px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:10.5px;"><b style="color:#fff;">${h.name}</b> <span style="color:var(--gold);">Lv.${h.level}</span> (${cls.shortName})</span>
          <span style="font-size:9px;font-weight:700;color:${pos ? '#4ade80' : '#94a3b8'};">${posTxt} • CP:${cp}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:9px;color:#cbd5e1;">
          <span>HP:${st.maxHp} | MP:${st.maxMp}</span>
          <span>Atk:${st.pAtk}/${st.mAtk} | Def:${st.pDef}/${st.mDef} | Crit:${st.critRate}</span>
        </div>
      </div>`;
    }).join('');

    container.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:6px;">
      <div style="background:#121826;padding:6px 8px;border:1px solid #38bdf8;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:4px;">
        <div style="font-size:10px;">
          <b style="color:#38bdf8;">${isSetup ? `Расстановка: ${Math.ceil(arena.setupTimer)}с` : 'Автобой ПвП!'}</b>
          <div style="font-size:9px;color:var(--text-dim);">На поле: ${placedCount}/${eligible.length} (Тап по карточке → клик на поле)</div>
        </div>
        <div style="display:flex;gap:4px;flex-shrink:0;">
          ${isSetup ? '<button id="pvp-auto" class="l2-btn" style="padding:4px 6px;font-size:9.5px;">Авто</button><button id="pvp-go" class="l2-btn" style="padding:4px 7px;font-size:9.5px;border-color:#4ade80;color:#4ade80;">В бой!</button>' : ''}
          <button id="pvp-leave" class="l2-btn" style="padding:4px 6px;font-size:9.5px;border-color:#f87171;color:#fca5a5;">Выйти</button>
        </div>
      </div>
      ${isSetup ? `<div style="display:flex;flex-direction:column;gap:4px;">${cards}</div>` : '<div style="font-size:10px;color:var(--text-dim);text-align:center;padding:6px;">Идёт автобой ПвП 1х1 — наблюдайте за полем боя!</div>'}
    </div>`;

    container.querySelectorAll('.pvp-card').forEach(el => el.onclick = () => { if (isSetup) { arena.selectedHeroId = el.dataset.hid; renderTab(tabId, container, state, assets, callbacks); } });
    container.querySelector('#pvp-auto')?.addEventListener('click', () => { arena.autoDeploy(); renderTab(tabId, container, state, assets, callbacks); });
    container.querySelector('#pvp-go')?.addEventListener('click', () => { arena.startBattle(); renderTab(tabId, container, state, assets, callbacks); });
    container.querySelector('#pvp-leave')?.addEventListener('click', () => { if (callbacks.onExitPvp) callbacks.onExitPvp(); });
    return;
  }

  const stats = calculateHeroStats(state, ITEMS);
  const cls = BASE_CLASSES[state.classId] || BASE_CLASSES.fighter;

  // === ВКЛАДКА 1: БОЙ И ПИТОМЕЦ ===
  // === ВКЛАДКА 1: БОЙ (ПвЕ / РЕЙДЫ / ПвП) ===
  if (tabId === 'log') {
    const pet = state.pet || { level: 1, activeTimer: 0, cooldownTimer: 0 };
    const pStats = getPetStats(pet.level);
    const zone = ZONES.find(z => z.id === state.zoneId) || ZONES[0];
    const defeated = state.defeatedBosses || [];
    const bossDone = zone.boss && defeated.includes(zone.boss.id);

    const bossBlock = zone.boss ? `
      <div style="background:#151c2c;padding:8px;border:1px solid #ef4444;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-size:11px;color:#fbbf24;font-weight:700;">★ Рейд-Босс локации: ${zone.boss.name} (Lv.${zone.boss.lvl})</div>
          <div style="font-size:9.5px;color:var(--text-dim);margin-top:2px;">${bossDone ? 'Статус: Побеждён (доступен повторный фарм)' : 'Награда: открытие следующего города и редкий дроп'}</div>
        </div>
        <button class="l2-btn act-boss-fight" style="border-color:#ef4444;color:#fca5a5;flex-shrink:0;">В бой с Боссом</button>
      </div>
    ` : '';

    const sqPower = getSquadArenaPower(state);
    container.innerHTML = `
      <div style="padding:8px;display:flex;flex-direction:column;gap:8px;">
        <div style="background:#151d2e;padding:8px;border:1px solid #38bdf8;border-radius:8px;display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div>
              <div style="font-size:11px;font-weight:700;color:#38bdf8;">🏆 ПвП Арена 1х1 (Сетка 2×5)</div>
              <div style="font-size:9.5px;color:var(--text-dim);margin-top:2px;">Power (без гномов): <b style="color:#fbbf24;">${sqPower.totalCp.toLocaleString()} CP</b> (${sqPower.eligibleCount}/10) • Рейтинг: <b>${state.pvpRating || 1000}</b></div>
            </div>
            <button id="btn-enter-pvp" class="l2-btn" style="border-color:#38bdf8;color:#bae6fd;flex-shrink:0;">На Арену</button>
          </div>
          <div style="font-size:9.5px;color:#94a3b8;line-height:1.3;">До 10 бойцов (Fighter/Mystic). Соски бесплатны. При поражении — штраф смерти (-100% EXP / -1 LVL) всем участникам!</div>
        </div>
        <div style="background:#101624;padding:8px;border:1px solid var(--border-dim);border-radius:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:10.5px;font-weight:700;color:var(--gold);">👑 Топ-10 ПвП Арены (Онлайн)</span>
            <button id="btn-refresh-ladder" class="l2-btn" style="padding:2px 6px;font-size:9.5px;">↻</button>
          </div>
          <div id="pvp-ladder-list" style="display:flex;flex-direction:column;gap:2px;font-size:10px;color:var(--text-dim);">Загрузка рейтинга...</div>
        </div>

        <div style="background:var(--panel-alt);padding:7px 9px;border:1px solid var(--border-gold);border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
          <div>
            <b style="color:#56d6c9;">Питомец (${state.name}) Lv.${pet.level}/${pStats.maxLevel || 10}</b>
            <div style="color:var(--text-dim);font-size:10px;">Сбор: ${pStats.durationMins} мин | КД: ${pStats.cooldownHours} ч | Скор: ${pStats.speed}</div>
          </div>
          <button id="btn-up-pet" class="l2-btn" ${!pStats.upgradeCost || state.adena < pStats.upgradeCost ? 'disabled' : ''}>${pStats.upgradeCost ? 'Качать (' + pStats.upgradeCost.toLocaleString() + 'a)' : 'MAX (2ч)'}</button>
        </div>

        

        ${bossBlock}

        
        </div>
      </div>
    `;

    container.querySelector('#btn-up-pet')?.addEventListener('click', () => {
      if (!pStats.upgradeCost || state.adena < pStats.upgradeCost) return;
      state.adena -= pStats.upgradeCost;
      pet.level = (pet.level || 1) + 1;
      saveRootToActiveHero(state);
      callbacks.onToast(`Питомец улучшен до Lv.${pet.level}!`);
      callbacks.onStateChange();
    });

    
    const renderLadderRows = (rows) => {
      const box = container.querySelector("#pvp-ladder-list");
      if (!box) return;
      if (!rows || !rows.length) {
        box.innerHTML = "<div style='color:#64748b;'>Пока нет записей — стань первым на Арене!</div>";
        return;
      }
      box.innerHTML = rows.map((r, idx) => {
        const medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : `#${idx + 1}`));
        return `<div style="display:flex;justify-content:space-between;padding:2px 4px;background:rgba(255,255,255,0.03);border-radius:4px;">
          <span><b>${medal}</b> ${r.nickname || "Hero"}</span>
          <span><b style="color:#38bdf8;">${r.arena_rating || 1000}</b> pts · <span style="color:#fbbf24;">${(r.combat_power || 0).toLocaleString()} CP</span></span>
        </div>`;
      }).join("");
    };
    if (Date.now() - ladderFetchedAt < 30000 && cachedLadder.length) {
      renderLadderRows(cachedLadder);
    } else {
      fetchArenaLeaderboard(10).then(rows => { cachedLadder = rows; ladderFetchedAt = Date.now(); renderLadderRows(rows); });
    }
    container.querySelector("#btn-refresh-ladder")?.addEventListener("click", () => {
      ladderFetchedAt = 0;
      fetchArenaLeaderboard(10).then(rows => { cachedLadder = rows; ladderFetchedAt = Date.now(); renderLadderRows(rows); });
    });

    container.querySelector('#btn-enter-pvp')?.addEventListener('click', () => { if (callbacks.onEnterPvp) callbacks.onEnterPvp(); });
    container.querySelector('.act-boss-fight')?.addEventListener('click', () => {
      if (callbacks.onSpawnBoss) callbacks.onSpawnBoss();
    });
    return;
  }

  // === ВКЛАДКА 2: ПЕРСОНАЖ И ЭКИПИРОВКА ===
  if (tabId === 'char') {
    saveRootToActiveHero(state);
    const SN = { head:'Шлем', chest:'Верх', legs:'Низ', gloves:'Перчи', boots:'Сапоги', weapon:'Оружие', shield:'Щит', necklace:'Ожерелье', earring1:'Серьга 1', earring2:'Серьга 2', ring1:'Кольцо 1', ring2:'Кольцо 2' };
    const match = (sl, is) => sl === is || (sl.startsWith('earring') && is === 'earring') || (sl.startsWith('ring') && is === 'ring');
    const slotBox = (sl) => {
      const uid = state.equip[sl], it = uid ? state.inventory.find(i => i.uid === uid) : null, def = it ? ITEMS[it.itemId] : null;
      const subStat = def ? formatItemDetails(def, it.enchant) : 'Пусто';
      return `<div class="doll-slot" data-slot="${sl}" style="background:var(--panel-alt);border:1px solid ${def ? 'var(--border-gold)' : 'var(--border-dim)'};border-radius:6px;padding:4px;cursor:pointer;display:flex;align-items:center;gap:5px;min-height:38px;min-width:0;box-sizing:border-box;overflow:hidden;">
        ${def ? `<img src="${assets.getUrl(def.icon)}" style="width:22px;height:22px;image-rendering:pixelated;flex-shrink:0;">` : `<div style="width:22px;height:22px;border:1px dashed #2e3648;text-align:center;line-height:20px;font-size:9px;color:#4e586e;flex-shrink:0;">+</div>`}
        <div style="overflow:hidden;line-height:1.15;min-width:0;">
          <div style="font-size:8px;color:var(--text-dim);">${SN[sl]}</div>
          <div style="font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${def ? itemLabel(it.itemId, it.enchant) : 'Пусто'}</div>
          ${def ? `<div style="font-size:8px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${subStat}</div>` : ''}
        </div>
      </div>`;
    };

    let pickerHtml = '';
    if (equipSlotPicker) {
      const cands = state.inventory
        .filter(e => {
          const d = ITEMS[e.itemId];
          return d && match(equipSlotPicker, d.slot);
        })
        .sort((a, b) => {
          const wa = findItemWearer(state, a.uid) ? 1 : 0;
          const wb = findItemWearer(state, b.uid) ? 1 : 0;
          return wa - wb || (ITEMS[b.itemId]?.price || 0) - (ITEMS[a.itemId]?.price || 0);
        });
      pickerHtml = `<div style="background:#101522;border:1px solid var(--border-gold);border-radius:8px;padding:6px;margin-top:4px;">
        <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:4px;"><span>Выбор: <b>${SN[equipSlotPicker]}</b></span><button id="btn-close-pick" class="l2-btn">X</button></div>
        ${state.equip[equipSlotPicker] ? `<button id="btn-unequip-slot" class="l2-btn" style="width:100%;margin-bottom:4px;">Снять текущее</button>` : ''}
        ${cands.map(e => {
          const d = ITEMS[e.itemId];
          const w = findItemWearer(state, e.uid);
          const wBadge = w
            ? (w.id === state.activeHeroId ? '<span style="color:#4ade80;font-size:9px;">[Надето на вас]</span>' : `<span style="color:var(--cyan);font-size:9px;">[Снять с: ${w.name}]</span>`)
            : '<span style="color:#94a3b8;font-size:9px;">[Свободно]</span>';
          return `<div class="pick-item" data-uid="${e.uid}" style="padding:5px;background:var(--panel-alt);border:1px solid ${w ? 'var(--border-gold)' : 'var(--border-dim)'};border-radius:5px;margin-bottom:3px;cursor:pointer;font-size:10px;">
            <div style="display:flex;justify-content:space-between;gap:4px;"><span>${itemLabel(e.itemId, e.enchant)}</span>${wBadge}</div>
            <div style="font-size:9px;color:#cbd5e1;margin-top:1px;">${formatItemDetails(d, e.enchant)}</div>
          </div>`;
        }).join('') || '<div style="font-size:10px;color:var(--text-dim);">Нет вещей для этого слота</div>'}
      </div>`;
    }

    container.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;gap:4px;">
        <span style="color:var(--gold);font-weight:700;">ЭКИПИРОВКА (${cls.shortName} Lv.${state.level})</span>
        <div style="display:flex;gap:4px;">
          <button id="btn-auto-equip" class="l2-btn" style="border-color:#4ade80;color:#4ade80;">Автоодеть</button>
          <button id="btn-unequip-all" class="l2-btn">Снять всё</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:4px;width:100%;box-sizing:border-box;">${Object.keys(SN).map(slotBox).join('')}</div>
      ${pickerHtml}

      <div style="background:var(--panel-alt);border:1px solid var(--border-dim);border-radius:8px;padding:6px;font-size:10px;display:grid;grid-template-columns:1fr 1fr;gap:3px;">
        <div>Atk.Spd: <b>${stats.atkSpd}</b> | Cast: <b>${stats.castSpd}</b></div>
        <div>Spoil: <b>Lv.${stats.spoilLvl || 0}</b> | Craft: <b>Lv.${stats.craftLvl || 0}</b></div>
      </div>

      <div style="background:var(--panel-alt);border:1px solid var(--border-gold);border-radius:8px;padding:7px;display:flex;flex-direction:column;gap:5px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
          <span style="font-size:10.5px;font-weight:700;color:var(--gold);">ПРОКАЧКА СТАТОВ (ЗА ADENA + SP)</span>
          <div style="display:flex;gap:3px;">
            ${['x1', 'x10', 'max'].map(m => `<button type="button" class="l2-btn stat-mode" data-mode="${m}" style="padding:2px 6px;font-size:9px;${activeStatTrainMode === m ? 'background:#3a455e;color:#fff;' : ''}">${m.toUpperCase()}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${STAT_TRAIN_DEFS.map(def => {
            const upgCount = (state.statUpgrades && state.statUpgrades[def.key]) || 0;
            const baseVal = stats.baseStats ? stats.baseStats[def.key] : stats[def.key];
            const bonusVal = stats.trainedBonus ? stats.trainedBonus[def.key] : 0;
            const bundle = getStatTrainBundle(def, upgCount, activeStatTrainMode, state.adena || 0, state.sp || 0);
            const bonusHtml = bonusVal > 0 ? ` <span style="color:#2dd4bf;font-weight:700;">(+${bonusVal})</span>` : '';
            return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;background:#101522;padding:4px 6px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);">
              <div style="font-size:10.5px;min-width:0;">
                <span style="color:var(--text-dim);">${def.label}:</span> <b style="color:#fff;">${baseVal}</b>${bonusHtml}
              </div>
              <button type="button" class="l2-btn act-train-stat" data-key="${def.key}" style="padding:3px 7px;font-size:9px;white-space:nowrap;flex-shrink:0;" ${bundle.affordable ? '' : 'disabled'}>
                +${bundle.bonusGain} (${bundle.totalAdena.toLocaleString()}a + ${bundle.totalSp.toLocaleString()} SP)
              </button>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;

    container.querySelectorAll('.stat-mode').forEach(b => b.onclick = () => {
      activeStatTrainMode = b.dataset.mode;
      renderTab(tabId, container, state, assets, callbacks);
    });
    container.querySelectorAll('.act-train-stat').forEach(b => b.onclick = () => {
      const def = STAT_TRAIN_DEFS.find(d => d.key === b.dataset.key);
      if (!def) return;
      if (!state.statUpgrades) state.statUpgrades = {};
      const curCount = state.statUpgrades[def.key] || 0;
      const bundle = getStatTrainBundle(def, curCount, activeStatTrainMode, state.adena || 0, state.sp || 0);
      if (!bundle.affordable) return;
      state.adena -= bundle.totalAdena;
      state.sp -= bundle.totalSp;
      state.statUpgrades[def.key] = curCount + bundle.count;
      const hero = getActiveHero(state);
      if (hero) {
        if (!hero.statUpgrades) hero.statUpgrades = {};
        hero.statUpgrades[def.key] = state.statUpgrades[def.key];
      }
      saveRootToActiveHero(state);
      callbacks.onToast(`${def.label} +${bundle.bonusGain}!`);
      callbacks.onStateChange();
    });
    container.querySelectorAll('.doll-slot').forEach(el => el.onclick = () => { equipSlotPicker = el.dataset.slot; renderTab(tabId, container, state, assets, callbacks); });
    container.querySelector('#btn-close-pick')?.addEventListener('click', () => { equipSlotPicker = null; renderTab(tabId, container, state, assets, callbacks); });
    container.querySelector('#btn-unequip-slot')?.addEventListener('click', () => { state.equip[equipSlotPicker] = null; saveRootToActiveHero(state); equipSlotPicker = null; callbacks.onStateChange(); });
    container.querySelectorAll('.pick-item').forEach(el => el.onclick = () => { equipItemOnActiveHero(state, el.dataset.uid, equipSlotPicker); equipSlotPicker = null; callbacks.onStateChange(); });
    container.querySelector('#btn-unequip-all')?.addEventListener('click', () => {
      for (const sl of Object.keys(state.equip)) state.equip[sl] = null;
      saveRootToActiveHero(state);
      callbacks.onToast('Вся экипировка снята на склад');
      callbacks.onStateChange();
    });
    container.querySelector('#btn-auto-equip')?.addEventListener('click', () => {
      const isMystic = state.classId === 'mystic';
      const itemScore = (d, ench = 0) => {
        const s = d.stats || {};
        if (d.type === 'weapon') {
          if (isMystic && d.weaponKind !== 'magic') return -1;
          if (!isMystic && d.weaponKind === 'magic') return -1;
          return (isMystic ? (s.mAtk || 0) : (s.pAtk || 0)) + ench * 15;
        }
        return (s.pDef || 0) + (s.mDef || 0) + (s.maxHp || 0) * 0.1 + (isMystic ? (s.maxMp || 0) * 0.1 : 0) + ench * 10;
      };
      let equippedAny = false;
      for (const sl of Object.keys(SN)) {
        const curUid = state.equip[sl];
        const curItem = curUid ? state.inventory.find(i => i.uid === curUid) : null;
        const curSc = curItem ? itemScore(ITEMS[curItem.itemId], curItem.enchant) : -1;
        const freeCands = state.inventory
          .filter(e => {
            const d = ITEMS[e.itemId];
            if (!d || !match(sl, d.slot)) return false;
            const w = findItemWearer(state, e.uid);
            return !w;
          })
          .sort((a, b) => itemScore(ITEMS[b.itemId], b.enchant) - itemScore(ITEMS[a.itemId], a.enchant));
        const best = freeCands.at(0);
        if (best && itemScore(ITEMS[best.itemId], best.enchant) > curSc) {
          equipItemOnActiveHero(state, best.uid, sl);
          equippedAny = true;
        }
      }
      callbacks.onToast(equippedAny ? 'Надета лучшая свободная экипировка!' : 'Нет свободных улучшений на складе');
      callbacks.onStateChange();
    });

    const cloud = getCloudStatus();
    const cloudCard = document.createElement("div");
    cloudCard.style.cssText = "background:var(--panel-alt);border:1px solid var(--border-gold);border-radius:8px;padding:8px;margin-top:8px;";
    const statusBadge = cloud.online
      ? (cloud.mode === "account"
          ? `<span style="color:#4ade80;font-weight:bold;">Аккаунт: ${cloud.email || "Привязан"}</span>`
          : `<span style="color:#fbbf24;font-weight:bold;">Гость (Облако активно)</span>`)
      : `<span style="color:#f87171;">Офлайн (${cloud.error || "нет сети"})</span>`;
    const savedInfo = cloud.lastSaved ? ` · Синхр: ${cloud.lastSaved}` : "";
    cloudCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:11px;">
        <div>${statusBadge}<span style="color:var(--text-dim);">${savedInfo}</span></div>
        <button id="btn-cloud-save" class="l2-btn" style="padding:3px 8px;font-size:10px;">Сохранить</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${cloud.mode !== "account" ? `<button id="btn-cloud-link" class="l2-btn primary-btn" style="flex:1;padding:5px 8px;font-size:11px;">Привязать Email + Пароль</button>` : ""}
        <button id="btn-cloud-login" class="l2-btn" style="flex:1;padding:5px 8px;font-size:11px;">Войти в другой аккаунт</button>
      </div>
    `;
    container.appendChild(cloudCard);
    cloudCard.querySelector("#btn-cloud-save")?.addEventListener("click", () => callbacks.onCloudSave?.());
    cloudCard.querySelector("#btn-cloud-link")?.addEventListener("click", () => callbacks.onCloudLink?.());
    cloudCard.querySelector("#btn-cloud-login")?.addEventListener("click", () => callbacks.onCloudLogin?.());

    return;
  }

  // === ВКЛАДКА 3: СКИЛЛЫ (ИЗУЧЕНИЕ ЗА SP И ЭПИЧЕСКАЯ ЗАТОЧКА ЗА SP + ADENA) ===
  if (tabId === 'skills') {
    if (!state.skills) state.skills = {};
    const classSkills = Object.values(SKILLS).filter(s => s.classes.includes(state.classId));
    const rows = classSkills.map(s => {
      const curLvl = Number(state.skills[s.id] || 0);
      const isMax = curLvl >= s.maxLvl;
      const pwr = s.basePower ? `Сила: ${getSkillPower(s, Math.max(1, curLvl))}` : '';

      let lvlBadge = `<span style="font-size:10px;color:var(--text-dim);">Lv.${curLvl}/${s.maxLvl}</span>`;
      let btnTop = '';
      let btnSub = '';
      let canUpgrade = false;
      let btnStyle = 'min-width:104px;max-width:118px;flex-shrink:0;text-align:center;line-height:1.2;padding:4px 5px;';

      if (!isMax) {
        const cost = getSkillUpgradeCost(s, curLvl);
        canUpgrade = (state.sp || 0) >= cost;
        btnTop = curLvl === 0 ? 'Учить' : '+1 Ур.';
        btnSub = `${cost.toLocaleString()} SP`;
      } else {
        const ench = getSkillEnchantInfo(s, curLvl);
        if (ench.plusLvl > 0) {
          lvlBadge = `<span style="font-size:10px;color:#2dd4bf;font-weight:800;background:rgba(45,212,191,0.12);padding:1px 4px;border-radius:4px;border:1px solid rgba(45,212,191,0.35);">Lv.${s.maxLvl} +${ench.plusLvl}</span>`;
        } else {
          lvlBadge = `<span style="font-size:10px;color:#fbbf24;font-weight:700;">Lv.${s.maxLvl} MAX</span>`;
        }
        canUpgrade = (state.sp || 0) >= ench.spCost && (state.adena || 0) >= ench.adenaCost;
        const pct = Math.round(ench.chance * 100);
        btnTop = `Точить +${ench.nextPlus} (${pct}%)`;
        btnSub = `${ench.spCost.toLocaleString()} SP + ${ench.adenaCost.toLocaleString()}a`;
        btnStyle += 'border-color:#2dd4bf;color:#99f6e4;';
      }

      return `
        <div style="background:var(--panel-alt);padding:6px 7px;border:1px solid ${curLvl > s.maxLvl ? '#2dd4bf' : (curLvl > 0 ? 'var(--border-gold)' : 'var(--border-dim)')};border-radius:8px;display:flex;flex-direction:column;gap:3px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="display:flex;align-items:center;gap:6px;flex:1;min-width:0;">
              <img src="${assets.getUrl(s.icon)}" style="width:26px;height:26px;flex-shrink:0;image-rendering:pixelated;">
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
                  <b style="color:var(--gold);font-size:11px;">${s.name}</b>
                  ${lvlBadge}
                </div>
                <div style="font-size:9.5px;color:var(--text-main);margin-top:1px;">${pwr}${pwr && s.mpCost ? ' | ' : ''}${s.mpCost ? `MP: ${s.mpCost}` : (!pwr ? 'Пассивный навык' : '')}</div>
              </div>
            </div>
            <button type="button" class="l2-btn act-sk-up" data-id="${s.id}" style="${btnStyle}" ${canUpgrade ? '' : 'disabled'}>
              <div style="font-size:9px;font-weight:700;white-space:nowrap;pointer-events:none;">${btnTop}</div>
              <div style="font-size:7.5px;opacity:0.9;margin-top:1px;white-space:nowrap;pointer-events:none;">${btnSub}</div>
            </button>
          </div>
          <div style="font-size:9.5px;color:var(--text-dim);line-height:1.3;">${s.desc}${isMax ? ' <span style="color:#fcd34d;">(При неудаче сброс на Lv.' + s.maxLvl + ')</span>' : ''}</div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div style="padding:8px;display:flex;flex-direction:column;gap:6px;">
        <div style="background:#121826;padding:6px 8px;border:1px solid var(--border-gold);border-radius:8px;font-size:11px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span>Герой <b>${state.name}</b>:</span>
          <span><b style="color:#38bdf8;">${(state.sp || 0).toLocaleString()} SP</b> • <b style="color:var(--gold);">${(state.adena || 0).toLocaleString()} a</b></span>
        </div>
        ${rows}
      </div>
    `;

    container.querySelectorAll('.act-sk-up').forEach(btn => {
      let locked = false;
      const handleUpgrade = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (locked || btn.disabled) return;
        locked = true;
        const s = SKILLS[btn.dataset.id];
        if (!s) { locked = false; return; }
        if (!state.skills) state.skills = {};
        const cur = Number(state.skills[s.id] || 0);
        const hero = getActiveHero(state);

        if (cur < s.maxLvl) {
          const cost = getSkillUpgradeCost(s, cur);
          if ((state.sp || 0) < cost) { locked = false; return; }
          state.sp -= cost;
          const nextLvl = cur + 1;
          state.skills[s.id] = nextLvl;
          if (hero) {
            if (!hero.skills) hero.skills = {};
            hero.skills[s.id] = nextLvl;
          }
          if (s.type !== 'passive') state.enabledSkills[s.id] = true;
          saveRootToActiveHero(state);
          callbacks.onToast(`${s.name} повышен до Lv.${nextLvl}!`);
          callbacks.onSkillsChanged();
          return;
        }

        const ench = getSkillEnchantInfo(s, cur);
        if ((state.sp || 0) < ench.spCost || (state.adena || 0) < ench.adenaCost) { locked = false; return; }
        state.sp -= ench.spCost;
        state.adena -= ench.adenaCost;
        const pct = Math.round(ench.chance * 100);
        const success = Math.random() < ench.chance;
        if (success) {
          const nextLvl = cur + 1;
          state.skills[s.id] = nextLvl;
          if (hero) {
            if (!hero.skills) hero.skills = {};
            hero.skills[s.id] = nextLvl;
          }
          saveRootToActiveHero(state);
          playEpicResultFx({
            forgingText: `Сверхзаточка умения (${pct}%)...`,
            title: `✨ ЗАТОЧКА УМЕНИЯ +${ench.nextPlus}!`,
            subtitle: `${s.name} усилен до Lv.${s.maxLvl} +${ench.nextPlus}`,
            itemDef: { name: s.name, iconUrl: assets.getUrl(s.icon) },
            enchant: ench.nextPlus,
            mode: 'masterwork'
          }, () => callbacks.onSkillsChanged());
        } else {
          state.skills[s.id] = s.maxLvl;
          if (hero) {
            if (!hero.skills) hero.skills = {};
            hero.skills[s.id] = s.maxLvl;
          }
          saveRootToActiveHero(state);
          playEpicResultFx({
            forgingText: `Сверхзаточка умения (${pct}%)...`,
            title: '💥 СБОЙ ЗАТОЧКИ УМЕНИЯ!',
            subtitle: `${s.name} сброшен на базовый Lv.${s.maxLvl}`,
            itemDef: { name: s.name, iconUrl: assets.getUrl(s.icon) },
            enchant: 0,
            mode: 'fail'
          }, () => callbacks.onSkillsChanged());
        }
      };
      btn.addEventListener('pointerdown', handleUpgrade);
      btn.addEventListener('click', handleUpgrade);
    });
    return;
  }

  // === ВКЛАДКА 4: СУМКА (БЕЗ МАГАЗИНА + ИЗУЧЕНИЕ РЕЦЕПТОВ) ===
  if (tabId === 'inv') {
    const learnedList = state.learnedRecipes || [];
        const invCats = [
      { id: 'all', label: 'Все' },
      { id: 'gear', label: 'Экип.' },
      { id: 'res', label: 'Ресурсы' },
      { id: 'mat', label: 'Куски' },
      { id: 'rec', label: 'Рецепты' },
      { id: 'misc', label: 'Точки/Расх.' }
    ];
    const matchInvCat = (def) => {
      if (!def || activeInvCat === 'all') return true;
      if (activeInvCat === 'gear') return def.type === 'weapon' || def.type === 'armor';
      if (activeInvCat === 'res') return def.type === 'resource';
      if (activeInvCat === 'mat') return def.type === 'material';
      if (activeInvCat === 'rec') return def.type === 'recipe';
      if (activeInvCat === 'misc') return def.type === 'enchant' || def.type === 'consumable';
      return true;
    };
    const invCatBar = `<div style="display:flex;flex-wrap:wrap;gap:4px;">${invCats.map(c => `<button class="l2-btn inv-cat" data-cat="${c.id}" style="padding:3px 6px;font-size:10px;${activeInvCat === c.id ? 'background:#3a455e;border-color:var(--border-gold);color:#fff;' : ''}">${c.label}</button>`).join('')}</div>`;
    const filteredInv = state.inventory.filter(entry => matchInvCat(ITEMS[entry.itemId]));
    const invRows = filteredInv.map(entry => {
      const def = ITEMS[entry.itemId];
      if (!def) return '';
      const wearer = findItemWearer(state, entry.uid);
      const isEqByMe = wearer && wearer.id === state.activeHeroId;
      const isEqByOther = wearer && wearer.id !== state.activeHeroId;
      const isGear = def.type === 'weapon' || def.type === 'armor';
      const canEq = isGear && !isEqByMe;
      const isRecipe = def.type === 'recipe' && def.recipeId;
      const isStudied = isRecipe && learnedList.includes(def.recipeId);
      const canSell = !wearer && def.price > 0;
      const sellPrice = Math.max(1, Math.floor(def.price * 0.4));
      const canCryst = !wearer && isGear && def.grade && def.grade !== 'NG' && (def.crystalCount || 0) > 0;
      const crystYield = canCryst ? Math.round(def.crystalCount * (1 + (entry.enchant || 0) * 0.15)) : 0;
      const detailsHtml = formatItemDetails(def, entry.enchant);
      const typeLabels = { weapon: 'Оружие', armor: 'Броня/Бижа', resource: 'Ресурс', material: 'Кусок (Key Mat.)', recipe: 'Свиток рецепта', enchant: 'Заточка', consumable: 'Расходник' };

      let statusHtml = typeLabels[def.type] || def.type;
      if (isEqByMe) statusHtml = '<span style="color:var(--gold);">Надето на вас</span>';
      else if (isEqByOther) statusHtml = `<span style="color:var(--cyan);">Надето: ${wearer.name}</span>`;
      else if (isStudied) statusHtml = '<span style="color:#4ade80;font-weight:700;">[Изучен — можно продать]</span>';
      else if (isRecipe) statusHtml = '<span style="color:#fbbf24;">Новый рецепт (изучи в книгу!)</span>';

      const stackCount = entry.count || 1;
      const totalStackPrice = sellPrice * stackCount;
      const swipeHint = canSell ? `<div style="font-size:8.5px;color:#64748b;margin-top:1px;">→ Свайп вправо: продать всё (+${totalStackPrice.toLocaleString()}a)</div>` : '';
      return `
        <div class="inv-swipe-wrap" data-uid="${entry.uid}" data-cansell="${canSell ? '1' : '0'}">
          ${canSell ? `<div class="inv-swipe-bg">💰 Продать всё (${stackCount} шт): +${totalStackPrice.toLocaleString()}a</div>` : ''}
          <div class="inv-swipe-card" style="border-color:${wearer ? 'var(--border-gold)' : (isStudied ? '#285e3c' : 'var(--border-dim)')};">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <img src="${assets.getUrl(def.icon)}" style="width:24px;height:24px;image-rendering:pixelated;flex-shrink:0;">
              <div style="min-width:0;">
                <div>${itemLabel(entry.itemId, entry.enchant)} ${stackCount > 1 ? `<b>x${stackCount}</b>` : ''}</div>
                ${detailsHtml ? `<div style="font-size:9.5px;color:#cbd5e1;margin-top:1px;">${detailsHtml}</div>` : ''}
                <div style="font-size:9.5px;color:var(--text-dim);margin-top:1px;">${statusHtml}</div>
                ${swipeHint}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              ${isRecipe && !isStudied ? `<button class="l2-btn act-study" data-uid="${entry.uid}" style="border-color:#4ade80;color:#4ade80;">Изучить</button>` : ''}
              ${canEq ? `<button class="l2-btn act-equip" data-uid="${entry.uid}">${isEqByOther ? 'Переодеть' : 'Надеть'}</button>` : ''}
              ${canCryst ? `<button class="l2-btn act-cryst" data-uid="${entry.uid}" title="Кристаллизовать" style="border-color:#38bdf8;color:#38bdf8;">💎${crystYield}</button>` : ''}
              ${canSell ? `<button class="l2-btn act-sell" data-uid="${entry.uid}">+${sellPrice}a</button>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
        <span style="color:var(--gold);font-weight:700;">РЮКЗАК (${filteredInv.length}/${state.inventory.length})</span>
        <span style="color:var(--text-dim);font-size:10px;">Изучено рецептов: <b>${learnedList.length}</b></span>
      </div>
      ${invCatBar}
      ${invRows || '<div style="color:var(--text-dim);">В этой категории пока пусто.</div>'}
    </div>`;

    container.querySelectorAll('.inv-cat').forEach(b => b.onclick = () => {
      activeInvCat = b.dataset.cat;
      renderTab(tabId, container, state, assets, callbacks);
    });

    container.querySelectorAll('.act-study').forEach(b => b.onclick = () => {
      const idx = state.inventory.findIndex(i => i.uid === b.dataset.uid);
      if (idx === -1) return;
      const entry = state.inventory[idx];
      const def = ITEMS[entry.itemId];
      if (!def || !def.recipeId) return;
      if (!Array.isArray(state.learnedRecipes)) state.learnedRecipes = [];
      if (!state.learnedRecipes.includes(def.recipeId)) {
        state.learnedRecipes.push(def.recipeId);
        if ((entry.count || 1) > 1) entry.count -= 1;
        else state.inventory.splice(idx, 1);
        callbacks.onToast(`Изучен рецепт: ${def.name}!`);
        callbacks.onStateChange();
      }
    });

    container.querySelectorAll('.act-equip').forEach(b => b.onclick = () => {
      if (equipItemOnActiveHero(state, b.dataset.uid)) callbacks.onStateChange();
    });

    container.querySelectorAll('.act-cryst').forEach(b => b.onclick = () => {
      const idx = state.inventory.findIndex(i => i.uid === b.dataset.uid);
      if (idx === -1) return;
      const e = state.inventory[idx];
      if (findItemWearer(state, e.uid)) return;
      const d = ITEMS[e.itemId];
      if (!d || !d.crystalCount || !d.grade || d.grade === 'NG') return;
      const cId = 'cryst_' + d.grade.toLowerCase();
      const yieldCnt = Math.round(d.crystalCount * (1 + (e.enchant || 0) * 0.15));
      state.inventory.splice(idx, 1);
      addItem(state, cId, yieldCnt);
      callbacks.onToast(`Кристаллизация: +${yieldCnt} ${ITEMS[cId]?.name || cId}!`);
      callbacks.onStateChange();
    });

    container.querySelectorAll('.inv-swipe-wrap[data-cansell="1"]').forEach(wrap => {
      const card = wrap.querySelector('.inv-swipe-card');
      if (!card) return;
      let startX = 0, startY = 0, curX = 0, swiping = false;
      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        startX = e.clientX; startY = e.clientY; curX = 0; swiping = true;
        card.classList.add('dragging');
      });
      card.addEventListener('pointermove', (e) => {
        if (!swiping) return;
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dx) < 12) {
          swiping = false; card.classList.remove('dragging'); card.style.transform = ''; return;
        }
        if (dx > 0) { curX = Math.min(220, dx); card.style.transform = `translateX(${curX}px)`; }
      });
      const finishSwipe = () => {
        if (!swiping) return;
        swiping = false; card.classList.remove('dragging');
        if (curX >= 75) {
          card.style.transform = 'translateX(110%)';
          const uid = wrap.dataset.uid;
          setTimeout(() => {
            const idx = state.inventory.findIndex(i => i.uid === uid);
            if (idx === -1) return;
            const entry = state.inventory[idx];
            if (findItemWearer(state, entry.uid)) return;
            const d = ITEMS[entry.itemId];
            const cnt = entry.count || 1;
            const gain = Math.max(1, Math.floor(d.price * 0.4)) * cnt;
            state.adena += gain;
            state.inventory.splice(idx, 1);
            callbacks.onToast(`Продано ${d.name} x${cnt} за +${gain.toLocaleString()}a!`);
            callbacks.onStateChange();
          }, 120);
        } else { card.style.transform = ''; }
      };
      card.addEventListener('pointerup', finishSwipe);
      card.addEventListener('pointercancel', finishSwipe);
    });

    container.querySelectorAll('.act-sell').forEach(b => b.onclick = () => {
      const idx = state.inventory.findIndex(i => i.uid === b.dataset.uid);
      if (idx === -1) return;
      const e = state.inventory[idx];
      if (findItemWearer(state, e.uid)) return;
      state.adena += Math.max(1, Math.floor(ITEMS[e.itemId].price * 0.4));
      if ((e.count || 1) > 1) e.count -= 1;
      else state.inventory.splice(idx, 1);
      callbacks.onStateChange();
    });
    return;
  }

  // === ВКЛАДКА 5: КРАФТ (ПРОВЕРКА ИЗУЧЕННЫХ РЕЦЕПТОВ И ARTISAN) ===
  if (tabId === 'craft') {
    const artisanHero = (state.heroes || []).find(h => h.classId === 'artisan');
    const artisanLvl = artisanHero ? artisanHero.level : 0;
    const craftSkillLvl = artisanHero ? (artisanHero.skills?.create_item || 0) : 0;
    const isArtisanActive = state.classId === 'artisan';
    const learnedList = state.learnedRecipes || [];

        const craftCats = [
      { id: 'all', label: 'Все' },
      { id: 'res', label: 'Ресурсы' },
      { id: 'misc', label: 'Кристаллы/Соски' },
      { id: 'weapon', label: 'Оружие' },
      { id: 'armor', label: 'Броня' },
      { id: 'jewel', label: 'Бижа' }
    ];
    const craftGrades = ['all', 'NG', 'D', 'C', 'B', 'A', 'S'];
    const matchCraft = (rec) => {
      const cat = rec.category || '';
      const resDef = ITEMS[rec.resultId];
      if (activeCraftCat === 'res' && cat !== 'Сложные ресурсы') return false;
      if (activeCraftCat === 'misc' && cat !== 'Кристаллы' && cat !== 'Соски') return false;
      if (activeCraftCat === 'weapon' && !cat.startsWith('Оружие')) return false;
      if (activeCraftCat === 'armor' && !cat.startsWith('Броня')) return false;
      if (activeCraftCat === 'jewel' && !cat.startsWith('Бижутерия')) return false;
      if (activeCraftGrade !== 'all' && (resDef?.grade || 'NG') !== activeCraftGrade) return false;
      return true;
    };
    const craftCatBar = `<div style="display:flex;flex-wrap:wrap;gap:4px;">${craftCats.map(c => `<button class="l2-btn craft-cat" data-cat="${c.id}" style="padding:3px 6px;font-size:10px;${activeCraftCat === c.id ? 'background:#3a455e;border-color:var(--border-gold);color:#fff;' : ''}">${c.label}</button>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:3px;">${craftGrades.map(g => `<button class="l2-btn craft-grade" data-grade="${g}" style="padding:2px 6px;font-size:9.5px;${activeCraftGrade === g ? 'background:#2b354a;border-color:var(--cyan);color:var(--cyan);' : ''}">${g === 'all' ? 'Все ранги' : g}</button>`).join('')}</div>`;
    const filteredRecipes = RECIPES.filter(matchCraft);
    const rows = filteredRecipes.map(rec => {
      const reqLvl = rec.reqArtisanLvl || 1;
      const reqSk = rec.reqCraftSkillLvl || 1;
      const lvlOk = artisanLvl >= reqLvl;
      const skOk = craftSkillLvl >= reqSk;
      const recStudied = !rec.recipeItemId || learnedList.includes(rec.id);
      const matsOk = rec.mats.every(m => getItemCount(state, m.itemId) >= m.count);
      const canCraft = isArtisanActive && lvlOk && skOk && recStudied && matsOk && state.adena >= rec.adenaCost && state.mp >= rec.mpCost;

      const matsHtml = rec.mats.map(m => {
        const have = getItemCount(state, m.itemId);
        return `<span style="color:${have >= m.count ? '#6ee787' : '#e07a7a'};">${ITEMS[m.itemId]?.name}: ${have}/${m.count}</span>`;
      }).join(' | ');

      const resDef = ITEMS[rec.resultId];
      const resDetails = formatItemDetails(resDef, 0);
      const recBadge = !rec.recipeItemId
        ? '<span style="color:#94a3b8;">Базовый</span>'
        : (recStudied ? '<span style="color:#4ade80;">Рецепт изучен</span>' : `<span style="color:#f87171;">Нужен свиток: ${ITEMS[rec.recipeItemId]?.name}</span>`);

      return `<div style="background:var(--panel-alt);padding:7px;border:1px solid ${lvlOk && skOk && recStudied ? 'var(--border-dim)' : '#4a2525'};border-radius:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
          <div>
            <span style="font-size:8.5px;color:var(--cyan);text-transform:uppercase;">${rec.category || 'Крафт'}</span>
            <div><b>${itemLabel(rec.resultId)} ${rec.resultCount > 1 ? `x${rec.resultCount}` : ''}</b> <span style="font-size:9.5px;color:var(--text-dim);font-weight:400;">(${getItemCount(state, rec.resultId).toLocaleString()})</span></div>
            ${resDetails ? `<div style="font-size:9.5px;color:#cbd5e1;margin-top:1px;">${resDetails}</div>` : ''}
            <div style="font-size:9px;margin-top:1px;">
              <span style="color:${lvlOk ? '#4ade80' : '#f87171'};">Artisan Lv.${reqLvl}</span> •
              <span style="color:${skOk ? '#38bdf8' : '#f87171'};">Create Item Lv.${reqSk}</span>
            </div>
          </div>
          <button class="l2-btn act-craft" data-id="${rec.id}" style="min-width:96px;max-width:106px;flex-shrink:0;text-align:center;font-size:9.5px;padding:5px 6px;white-space:nowrap;" ${canCraft ? '' : 'disabled'}>Крафт (${rec.adenaCost}a)</button>
        </div>
        <div style="font-size:10px;color:var(--text-dim);margin-top:2px;">${recBadge} | Шанс: <b style="color:${(rec.successChance || 100) < 100 ? '#fbbf24' : '#4ade80'};">${rec.successChance || 100}%</b> | MP: ${rec.mpCost}</div>
        <div style="font-size:10px;margin-top:2px;">${matsHtml}</div>
      </div>`;
    }).join('');

    let bannerAction = '';
    if (!artisanHero) {
      bannerAction = '<button id="btn-hire-artisan" class="l2-btn">Нанять Крафтера</button>';
    } else if (!isArtisanActive) {
      bannerAction = '<button id="btn-to-artisan" class="l2-btn">Перейти на Крафтера</button>';
    }

    const banner = `<div style="background:#121826;padding:7px 9px;border:1px solid var(--border-gold);border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
      <div>
        <div>Крафтер: <b style="color:var(--gold);">${artisanHero ? `${artisanHero.name} (Lv.${artisanLvl})` : 'Не нанят'}</b> | Create Item: <b style="color:var(--cyan);">Lv.${craftSkillLvl}</b></div>
        <div style="font-size:9.5px;color:var(--text-dim);">${isArtisanActive ? (craftSkillLvl >= 4 ? 'Бонус Lv.4+: 25% шанс скрафтить +1!' : 'Изучай свитки рецептов в Сумке') : 'Крафт доступен только когда активен Гном-Крафтер'}</div>
      </div>
      ${bannerAction}
    </div>`;

    container.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:6px;">${banner}${craftCatBar}${rows || '<div style="color:var(--text-dim);font-size:11px;padding:6px;">Нет рецептов в выбранной категории.</div>'}</div>`;
    container.querySelectorAll('.craft-cat').forEach(b => b.onclick = () => {
      activeCraftCat = b.dataset.cat;
      renderTab(tabId, container, state, assets, callbacks);
    });
    container.querySelectorAll('.craft-grade').forEach(b => b.onclick = () => {
      activeCraftGrade = b.dataset.grade;
      renderTab(tabId, container, state, assets, callbacks);
    });
    container.querySelector('#btn-to-artisan')?.addEventListener('click', () => {
      if (artisanHero && callbacks.onSwitchHero) callbacks.onSwitchHero(artisanHero.id);
    });
    container.querySelector('#btn-hire-artisan')?.addEventListener('click', () => {
      if (callbacks.onOpenHire) callbacks.onOpenHire();
    });
    container.querySelectorAll('.act-craft').forEach(b => b.onclick = () => {
      const rec = RECIPES.find(r => r.id === b.dataset.id);
      if (!rec) return;
      state.adena -= rec.adenaCost; state.mp -= rec.mpCost;
      for (const m of rec.mats) removeItem(state, m.itemId, m.count);
      const def = ITEMS[rec.resultId];
      const chance = rec.successChance || 100;
      const success = Math.random() * 100 < chance;
      const masterwork = success && craftSkillLvl >= 4 && (def.type === 'weapon' || def.type === 'armor') && Math.random() < 0.25;
      if (success) addItem(state, rec.resultId, rec.resultCount, masterwork ? 1 : 0);
      if (chance >= 100 && !masterwork) {
        callbacks.onToast(`⚔ Создано: ${def.name} (x${rec.resultCount})`);
        callbacks.onStateChange();
        return;
      }
      playEpicResultFx({
        forgingText: `Кузница гномов (${chance}%)...`,
        title: !success ? '💥 ФЕЙЛ КРАФТА!' : (masterwork ? '✨ ШЕДЕВР МАСТЕРА!' : '⚔ УСПЕШНЫЙ КРАФТ!'),
        subtitle: !success ? `Ресурсы сгорели при ковке (шанс ${chance}%)` : (masterwork ? `Создано с заточкой +1! (x${rec.resultCount})` : `Получено в рюкзак: x${rec.resultCount}`),
        itemDef: { name: def.name, iconUrl: assets.getUrl(def.icon) },
        enchant: masterwork ? 1 : 0,
        mode: !success ? 'fail' : (masterwork ? 'masterwork' : 'success')
      }, () => callbacks.onStateChange());
    });
    return;
  }

  // === ВКЛАДКА 6: ТОЧКА (D / C / B / A / S) ===
  if (tabId === 'enchant') {
    const scrollMap = {
      D: { weapon: 'ewd', armor: 'ead', cryst: 'cryst_d' },
      C: { weapon: 'ewc', armor: 'eac', cryst: 'cryst_c' },
      B: { weapon: 'ewb', armor: 'eab', cryst: 'cryst_b' },
      A: { weapon: 'ewa', armor: 'eaa', cryst: 'cryst_a' },
      S: { weapon: 'ews', armor: 'eas', cryst: 'cryst_s' }
    };

    const allGear = state.inventory.filter(e => {
      const d = ITEMS[e.itemId];
      return d && ['weapon', 'armor', 'accessory', 'jewelry'].includes(d.type) && d.grade && d.grade !== 'NG';
    });

    const gear = allGear.filter(e => activeEnchantGrade === 'all' || ITEMS[e.itemId].grade === activeEnchantGrade);

    const grades = ['all', 'D', 'C', 'B', 'A', 'S'];
    const gradeBar = `<div style="display:flex;gap:4px;">
      ${grades.map(g => {
        const label = g === 'all' ? 'Все' : g;
        const active = activeEnchantGrade === g;
        return `<button class="l2-btn ench-grade" data-grade="${g}" style="flex:1;padding:4px 2px;font-size:10px;${active ? 'background:#3a455e;color:#fff;' : ''}">${label}</button>`;
      }).join('')}
    </div>`;

    const rows = gear.map(entry => {
      const def = ITEMS[entry.itemId];
      const map = scrollMap[def.grade] || scrollMap.D;
      const scId = def.type === 'weapon' ? map.weapon : map.armor;
      const hasScroll = getItemCount(state, scId) > 0;
      const cur = entry.enchant || 0;
      const chance = cur < 3 ? 100 : Math.max(25, 68 - (cur - 3) * 6);
      const safe = cur < 3;
      const wearer = findItemWearer(state, entry.uid);
      return `<div style="background:var(--panel-alt);padding:7px;border:1px solid ${wearer ? 'var(--border-gold)' : 'var(--border-dim)'};border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
          <img src="${assets.getUrl(def.icon)}" style="width:24px;height:24px;flex-shrink:0;image-rendering:pixelated;">
          <div style="min-width:0;">
            <div>${itemLabel(entry.itemId, cur)} ${wearer ? `<span style="font-size:9px;color:var(--gold);">[${wearer.name}]</span>` : ''}</div>
            <div style="font-size:9.5px;color:#cbd5e1;">${formatItemDetails(def, cur)}</div>
            <div style="font-size:10px;color:${safe ? '#4ade80' : '#fbbf24'};">Шанс: ${chance}% ${safe ? '(Безопасно)' : '(Риск слома!)'}</div>
          </div>
        </div>
        <button class="l2-btn act-ench" data-uid="${entry.uid}" style="flex-shrink:0;" ${hasScroll ? '' : 'disabled'}>Точить (${def.grade})</button>
      </div>`;
    }).join('');

    const header = `<div style="background:#121826;padding:6px 8px;border:1px solid var(--border-gold);border-radius:8px;font-size:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;">
      <span>D: <b>${getItemCount(state, 'ewd')}/${getItemCount(state, 'ead')}</b></span>
      <span>C: <b>${getItemCount(state, 'ewc')}/${getItemCount(state, 'eac')}</b></span>
      <span>B: <b>${getItemCount(state, 'ewb')}/${getItemCount(state, 'eab')}</b></span>
      <span>A: <b>${getItemCount(state, 'ewa')}/${getItemCount(state, 'eaa')}</b></span>
      <span>S: <b>${getItemCount(state, 'ews')}/${getItemCount(state, 'eas')}</b></span>
    </div>`;
    container.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:6px;">${header}${gradeBar}${rows || '<div style="color:var(--text-dim);padding:6px;">Нет экипировки выбранного грейда для заточки.</div>'}</div>`;

    container.querySelectorAll('.ench-grade').forEach(b => b.onclick = () => {
      activeEnchantGrade = b.dataset.grade;
      renderTab(tabId, container, state, assets, callbacks);
    });

    container.querySelectorAll('.act-ench').forEach(b => b.onclick = () => {
      const idx = state.inventory.findIndex(i => i.uid === b.dataset.uid);
      if (idx === -1) return;
      const entry = state.inventory[idx], def = ITEMS[entry.itemId];
      const map = scrollMap[def.grade] || scrollMap.D;
      const scId = def.type === 'weapon' ? map.weapon : map.armor;
      if (!removeItem(state, scId, 1)) return;
      const cur = entry.enchant || 0, chance = cur < 3 ? 100 : Math.max(25, 68 - (cur - 3) * 6);
      const success = Math.random() * 100 < chance;
      let newEnch = cur, cryst = 0;
      if (success) {
        entry.enchant = cur + 1;
        newEnch = entry.enchant;
      } else {
        cryst = Math.max(5, Math.floor((def.crystalCount || 15) * 0.7));
        for (const h of (state.heroes || [])) {
          for (const sl of Object.keys(h.equip || {})) if (h.equip[sl] === entry.uid) h.equip[sl] = null;
        }
        state.inventory.splice(idx, 1);
        addItem(state, map.cryst, cryst);
      }
      playEpicResultFx({
        forgingText: `Заточка свитка (${chance}%)...`,
        title: success ? `⚡ УСПЕХ! +${newEnch}` : '💥 ПРЕДМЕТ СЛОМАН!',
        subtitle: success ? `Сила предмета усилена до +${newEnch}!` : `Осколки собраны: +${cryst} ${ITEMS[map.cryst]?.name || 'Crystal'}`,
        itemDef: { name: def.name, iconUrl: assets.getUrl(def.icon) },
        enchant: success ? newEnch : 0,
        mode: success ? (newEnch >= 4 ? 'masterwork' : 'success') : 'fail'
      }, () => callbacks.onStateChange());
    });
    return;
  }

    // === ВКЛАДКА 7: ГОРОДА И ПОДЗОНЫ (ДРОП, СПОЙЛ, ТЕЛЕПОРТ И БОССЫ) ===
  if (tabId === 'zones') {
    const defeated = state.defeatedBosses || [];
    const mobColor = (mLvl) => {
      const d = mLvl - state.level;
      if (d <= -9) return '#3b82f6';
      if (d <= -6) return '#38bdf8';
      if (d <= -3) return '#4ade80';
      if (d <= 2) return '#f8fafc';
      if (d <= 4) return '#facc15';
      if (d <= 6) return '#f472b6';
      return '#ef4444';
    };

    // Группируем локации по городам в порядке их следования
    const cityGroups = [];
    const cityMap = new Map();
    for (const z of ZONES) {
      const cName = z.city || 'Region';
      if (!cityMap.has(cName)) {
        const grp = { city: cName, zones: [] };
        cityMap.set(cName, grp);
        cityGroups.push(grp);
      }
      cityMap.get(cName).zones.push(z);
    }

    const cityBlocks = cityGroups.map(grp => {
      const firstZ = grp.zones.at(0);
      const lastZ = grp.zones.at(-1);
      const cityLocked = firstZ?.reqBoss && !defeated.includes(firstZ.reqBoss);
      const cityBossDone = lastZ?.boss && defeated.includes(lastZ.boss.id);
      const hasActiveHero = grp.zones.some(z => z.id === state.zoneId);
      const minRec = firstZ?.minLvl || 1;
      const maxRec = lastZ?.boss?.lvl || (minRec + 9);

      const subCards = grp.zones.map(z => {
        const active = state.zoneId === z.id;
        const locked = z.reqBoss && !defeated.includes(z.reqBoss);
        const bossDone = z.boss && defeated.includes(z.boss.id);
        const stationed = (state.heroes || []).filter(h => h.zoneId === z.id).map(h => h.name);

        const mobsText = z.mobs.map(m => {
          const drops = (m.drops || []).map(d => `${ITEMS[d.itemId]?.name || d.itemId} (${Math.round(d.chance * 100)}%)`).join(', ');
          const spoil = (m.spoil || []).map(s => `${ITEMS[s.itemId]?.name || s.itemId} (${Math.round(s.chance * 100)}%)`).join(', ');
          return `<div style="margin-top:4px;padding:4px 5px;background:rgba(10,14,24,0.72);border-radius:5px;">
            <div>• <b style="color:${mobColor(m.lvl)};">Lv.${m.lvl} ${m.name}</b> <span style="color:var(--text-dim);">(${m.exp} EXP)</span></div>
            <div style="color:#cbd5e1;margin-top:1px;">Дроп: ${drops || '—'}</div>
            <div style="color:#2dd4bf;margin-top:1px;">Спойл: ${spoil || '—'}</div>
          </div>`;
        }).join('');

        const bossHtml = z.boss ? `<div style="margin-top:5px;padding-top:4px;border-top:1px dashed var(--border-dim);display:flex;justify-content:space-between;align-items:center;gap:4px;">
          <div><span style="font-size:10px;color:#fbbf24;">★ Рейд-Босс: <b>${z.boss.name}</b> (Lv.${z.boss.lvl}) ${bossDone ? '<span style="color:#4ade80;">[Побеждён]</span>' : ''}</span><div style="font-size:9px;color:#fcd34d;margin-top:2px;">Дроп Босса: ${(z.boss.drops||[]).map(d=>`${ITEMS[d.itemId]?.name||d.itemId} (${Math.round(d.chance*100)}%)`).join(", ")}</div></div>
          ${active ? '<button class="l2-btn act-boss" style="border-color:#ef4444;color:#fca5a5;">Бой с Боссом</button>' : ''}
        </div>` : '';

        return `<div style="background:#131926;padding:7px;border:1px solid ${active ? 'var(--border-gold)' : 'var(--border-dim)'};border-radius:7px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div>
              <div><b style="color:${active ? 'var(--gold)' : '#f8fafc'};font-size:11.5px;">${z.name}</b> <span style="font-size:9.5px;color:var(--text-dim);">(Lv.${z.recLvl} • Пачки x${z.packSize || 1})</span></div>
              ${z.farmFocus ? `<div style="font-size:9.5px;color:#4ade80;margin-top:1px;">${z.farmFocus}</div>` : ''}
            </div>
            <button class="l2-btn act-zone" data-id="${z.id}" ${active || locked ? 'disabled' : ''}>${locked ? 'Закрыто' : (active ? 'Здесь' : 'Телепорт')}</button>
          </div>
          ${stationed.length > 0 ? `<div style="font-size:9.5px;color:#38bdf8;margin-top:2px;">Фармят здесь: <b>${stationed.join(', ')}</b></div>` : ''}
          ${z.storyHint ? `<div style="font-size:9px;color:var(--text-dim);margin-top:2px;">${z.storyHint}</div>` : ''}
          <div style="font-size:9.5px;margin-top:2px;">${mobsText}</div>
          ${bossHtml}
        </div>`;
      }).join('');

      const cityStatus = cityLocked
        ? '<span style="color:#f87171;font-size:9.5px;">🔒 Закрыт (нужен Босс пред. города)</span>'
        : (cityBossDone ? '<span style="color:#4ade80;font-size:9.5px;">✔ Зачищен</span>' : '<span style="color:var(--cyan);font-size:9.5px;">Открыт</span>');

      return `<div style="background:var(--panel-alt);border:1px solid ${hasActiveHero ? 'var(--border-gold)' : (cityLocked ? '#3a2025' : 'var(--border-dim)')};border-radius:9px;padding:7px;opacity:${cityLocked ? '0.68' : '1'};display:flex;flex-direction:column;gap:5px;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.06);">
          <div>
            <span style="color:var(--gold);font-weight:800;font-size:12px;letter-spacing:0.3px;">🏰 ${grp.city}</span>
            <span style="font-size:9.5px;color:var(--text-dim);margin-left:4px;">(Lv.${minRec}–${maxRec} • ${grp.zones.length} лок.)</span>
          </div>
          ${cityStatus}
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">${subCards}</div>
      </div>`;
    }).join('');

    container.innerHTML = `<div style="padding:8px;display:flex;flex-direction:column;gap:8px;">${cityBlocks}</div>`;
    container.querySelectorAll('.act-zone').forEach(b => b.onclick = () => {
      const targetId = b.dataset.id;
      if (!targetId || targetId === state.zoneId) return;
      state.zoneId = targetId;
      state.isSitting = false;
      saveRootToActiveHero(state);
      callbacks.onZoneChange();
    });
    container.querySelectorAll('.act-boss').forEach(b => b.addEventListener('click', () => {
      if (callbacks.onSpawnBoss) callbacks.onSpawnBoss();
    }));
  }
}
