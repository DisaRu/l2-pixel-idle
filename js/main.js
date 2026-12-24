import { restoreCloudSession, registerAccount, loginAccount, logoutAccount, pullCloudSave, pushCloudSave, fetchCloudOpponents, getCachedSessionUser, markCloudDirty, isCloudDirty, verifyLocalSaveIntegrity } from "./engine/cloud.js?v=48";
import { PvpArenaEngine, isArenaEligibleHero } from './engine/arena.js?v=48';
import { initAssets, getSprite, getIconSrc } from './assets.js?v=48';
import { ITEMS } from './config/items.js?v=48';
import { BASE_CLASSES, expForNextLevel, calculateHeroStats } from './config/stats.js?v=48';
import { SKILLS } from './config/skills.js?v=48';
import { ZONES } from './config/zones.js?v=48';
import {
  createInitialState, loadState, saveState, getItemCount,
  simulateOfflineProgress, switchActiveHero, ensureHeroesRoster, saveRootToActiveHero,
  getHireCost, hireHero, tickBackgroundHeroes, getClassCount
} from './engine/state.js?v=48';
import { CombatEngine } from './engine/combat.js?v=48';
import { renderTab } from './ui/tabs.js?v=48';

let state = null;
let assets = null;
let combat = null;
let pvpArena = null;
function setArenaUiMode(isArena) {
  const disp = isArena ? 'none' : '';
  for (const sel of ['.top-bar', '#subclass-bar', '.bars-container', '.zone-overlay', '#cast-bar', '.action-bar', '.tab-nav']) {
    document.querySelectorAll(sel).forEach(el => { el.style.display = disp; });
  }
}
let activeTab = 'log';
let lastFrame = performance.now();
let saveAccum = 0;
let logRefreshAccum = 0;
let bgAccum = 0;
let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}

function showModal(title, htmlBody, btnText = 'Ок', onClose = null) {
  const modal = document.getElementById('modal');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = htmlBody;
  const closeBtn = document.getElementById('modal-close');
  closeBtn.classList.remove('hidden');
  closeBtn.textContent = btnText;
  modal.classList.remove('hidden');
  closeBtn.onclick = () => {
    modal.classList.add('hidden');
    if (onClose) onClose();
  };
}


function showAuthScreen(onAuthenticated) {
  const modal = document.getElementById("modal");
  const closeBtn = document.getElementById("modal-close");
  document.getElementById("modal-title").textContent = "L2 Pixel Idle — Вход";
  document.getElementById("modal-body").innerHTML = `
    <div style="font-size:11px;color:var(--text-dim);margin-bottom:8px;line-height:1.35;">
      Войди в аккаунт или создай новый, чтобы прогресс и офлайн-фарм сохранялись в облаке на любом устройстве.
    </div>
    <input id="inp-auth-login" type="text" placeholder="Логин (латиница/цифры, от 3 симв.)" maxlength="20" autocomplete="username" style="width:100%;padding:7px;margin-bottom:6px;background:#0a0e17;border:1px solid var(--border-dim);border-radius:6px;color:#fff;">
    <input id="inp-auth-pass" type="password" placeholder="Пароль (минимум 6 символов)" autocomplete="current-password" style="width:100%;padding:7px;margin-bottom:8px;background:#0a0e17;border:1px solid var(--border-dim);border-radius:6px;color:#fff;">
    <div id="auth-err" style="font-size:11px;color:#f87171;min-height:16px;margin-bottom:6px;"></div>
    <div style="display:flex;gap:6px;">
      <button id="btn-auth-login" class="l2-btn primary-btn" style="flex:1;padding:7px;">Войти</button>
      <button id="btn-auth-reg" class="l2-btn" style="flex:1;padding:7px;border-color:#38bdf8;color:#bae6fd;">Создать аккаунт</button>
    </div>
  `;
  closeBtn.classList.add("hidden");
  modal.classList.remove("hidden");

  const runAuth = async (isRegister) => {
    const login = document.getElementById("inp-auth-login")?.value?.trim();
    const pass = document.getElementById("inp-auth-pass")?.value;
    const errBox = document.getElementById("auth-err");
    const btnL = document.getElementById("btn-auth-login");
    const btnR = document.getElementById("btn-auth-reg");
    if (errBox) errBox.textContent = "";
    if (btnL) btnL.disabled = true;
    if (btnR) btnR.disabled = true;
    try {
      const user = isRegister ? await registerAccount(login, pass) : await loginAccount(login, pass);
      modal.classList.add("hidden");
      closeBtn.classList.remove("hidden");
      onAuthenticated(user, isRegister);
    } catch (err) {
      if (errBox) errBox.textContent = err?.message || "Ошибка авторизации";
    } finally {
      if (btnL) btnL.disabled = false;
      if (btnR) btnR.disabled = false;
    }
  };

  document.getElementById("btn-auth-login")?.addEventListener("click", () => runAuth(false));
  document.getElementById("btn-auth-reg")?.addEventListener("click", () => runAuth(true));
}

function showClassSelect(onPicked) {
  const cards = Object.entries(BASE_CLASSES).map(([id, c]) =>
    `<div class="cls-pick" data-cls="${id}" style="background:var(--panel-alt);border:1px solid var(--border-gold);border-radius:8px;padding:8px;cursor:pointer;margin-bottom:6px;">
      <div style="color:var(--gold);font-weight:bold;">${c.name}</div>
      <div style="font-size:11px;color:var(--text-dim);">${c.roleDesc}</div>
    </div>`).join('');
  const modal = document.getElementById('modal');
  document.getElementById('modal-title').textContent = 'Создание первого героя';
  document.getElementById('modal-body').innerHTML =
    `<div style="font-size:11px;color:var(--text-dim);margin-bottom:6px;">Дополнительных героев можно нанять позже за Адену.</div>
     <input id="inp-hero-name" type="text" value="Hero" maxlength="14" style="width:100%;padding:6px;margin-bottom:8px;background:#0a0e17;border:1px solid var(--border-dim);border-radius:6px;color:#fff;">${cards}`;
  const closeBtn = document.getElementById('modal-close');
  closeBtn.classList.add('hidden');
  modal.classList.remove('hidden');
  document.querySelectorAll('.cls-pick').forEach(el => el.onclick = () => {
    const name = (document.getElementById('inp-hero-name').value || 'Hero').trim();
    modal.classList.add('hidden');
    closeBtn.classList.remove('hidden');
    onPicked(el.dataset.cls, name);
  });
}

function openHireModal() {
  if (!state) return;
  const cards = Object.entries(BASE_CLASSES).map(([id, c]) => {
    const cost = getHireCost(state, id);
    const cnt = getClassCount(state, id);
    const limitReached = cost === null;
    const canAfford = !limitReached && state.adena >= cost;
    const badge = id === 'artisan' ? `Лимит: ${cnt}/1` : `В отряде: ${cnt}`;
    return `<div style="background:var(--panel-alt);border:1px solid ${canAfford ? 'var(--border-gold)' : 'var(--border-dim)'};border-radius:8px;padding:7px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
      <div>
        <div style="color:var(--gold);font-weight:bold;font-size:12px;">${c.shortName} <span style="font-size:9.5px;color:var(--cyan);">(${badge})</span></div>
        <div style="font-size:10px;color:var(--text-dim);">${c.roleDesc}</div>
      </div>
      <button class="l2-btn btn-do-hire" data-cls="${id}" ${canAfford ? '' : 'disabled'}>${limitReached ? 'Макс. 1' : cost.toLocaleString() + 'a'}</button>
    </div>`;
  }).join('');

  showModal(
    `Наём героя (Адена: ${state.adena.toLocaleString()}a)`,
    `<div style="font-size:10.5px;color:#94a3b8;margin-bottom:6px;">Каждый герой фармит свою локацию независимо со своим питомцем!</div>
     <input id="inp-hire-name" type="text" placeholder="Имя нового героя (необяз.)" maxlength="14" style="width:100%;padding:6px;margin-bottom:8px;background:#0a0e17;border:1px solid var(--border-dim);border-radius:6px;color:#fff;">
     ${cards}`,
    'Закрыть'
  );

  document.querySelectorAll('.btn-do-hire').forEach(btn => {
    btn.onclick = () => {
      const clsId = btn.dataset.cls;
      const rawName = (document.getElementById('inp-hire-name')?.value || '').trim();
      const defaultName = `${BASE_CLASSES[clsId].shortName}#${getClassCount(state, clsId) + 1}`;
      const hired = hireHero(state, clsId, rawName || defaultName);
      if (!hired) return;
      document.getElementById('modal').classList.add('hidden');
      if (combat) combat.resetZone();
      persistState(state);
      renderHeroBar();
      renderSkillBar();
      updateHud();
      refreshTab();
      showToast(`Нанят герой: ${hired.name}!`);
    };
  });
}

function handleSwitchHero(heroId) {
  if (combat && state) state.groundLoot = combat.groundLoot;
  if (!state || !switchActiveHero(state, heroId)) return;
  if (combat) {
    combat.groundLoot = Array.isArray(state.groundLoot) ? state.groundLoot : [];
    combat.resetZone(true);
  }
  persistState(state);
  renderHeroBar();
  renderSkillBar();
  updateHud();
  refreshTab();
  const z = ZONES.find(zn => zn.id === state.zoneId);
  showToast(`${state.name} (${BASE_CLASSES[state.classId]?.shortName}) • ${z?.name || ''}`);
}

function renderHeroBar() {
  const bar = document.getElementById('subclass-bar');
  if (!bar || !state) return;
  ensureHeroesRoster(state);
  const heroChips = state.heroes.map(h => {
    const active = h.id === state.activeHeroId;
    const clsShort = BASE_CLASSES[h.classId]?.shortName || h.classId;
    const z = ZONES.find(zn => zn.id === h.zoneId);
    const cityName = z ? (z.city || z.name) : '';
    const label = `${clsShort} Lv.${h.level}${cityName ? ' • ' + cityName : ''}`;
    return `<button class="sub-chip ${active ? 'active' : ''}" data-hid="${h.id}" title="${label}${z ? ' (' + z.name + ')' : ''}">
      <b>${clsShort} Lv.${h.level}</b><small style="font-size:8.5px;opacity:0.85;">• ${cityName}</small>
    </button>`;
  }).join('');

  bar.innerHTML = `${heroChips}<button id="btn-open-hire" class="sub-chip hire-chip" title="Нанять нового героя за Адену">+ Герой</button>`;
  bar.querySelectorAll('.sub-chip[data-hid]').forEach(btn => {
    btn.onclick = () => handleSwitchHero(btn.dataset.hid);
  });
  bar.querySelector('#btn-open-hire')?.addEventListener('click', openHireModal);
}

function renderSkillBar() {
  const bar = document.getElementById('skill-slots');
  const learned = Object.values(SKILLS).filter(
    s => s.classes.includes(state.classId) && s.type !== 'passive' && (state.skills[s.id] || 0) > 0
  );
  bar.innerHTML = learned.map(s => {
    const on = !!state.enabledSkills[s.id];
    const lvl = state.skills[s.id] || 1;
    return `<div class="skill-slot ${on ? 'enabled' : ''}" data-skill="${s.id}" title="${s.name} Lv.${lvl}">
      <img src="${assets.getUrl(s.icon)}" alt="${s.name}">
      <div class="skill-cd" id="cd-${s.id}"></div>
      <span class="skill-cd-txt" id="cdt-${s.id}"></span>
      ${on ? '<span class="skill-auto">ON</span>' : ''}
    </div>`;
  }).join('');
  bar.querySelectorAll('.skill-slot').forEach(el => {
    el.onclick = () => {
      const id = el.dataset.skill;
      state.enabledSkills[id] = !state.enabledSkills[id];
      persistState(state);
      renderSkillBar();
    };
  });
}

function persistState(st) {
  if (!st) return;
  saveState(st);
  markCloudDirty(st);
}
function refreshTab() {
  const container = document.getElementById('tab-content');
  if (!container || !state) return;
  const syncAll = () => {
    renderHeroBar();
    renderSkillBar();
    updateHud();
    refreshTab();
    persistState(state);
  };
  renderTab(activeTab, container, state, assets, {
    pvpArena,
    onCloudSave: async () => {
      if (!state) return;
      persistState(state);
      const ok = await pushCloudSave(state, true);
      showToast(ok ? "Прогресс сохранён в облако!" : "Ошибка облачного сохранения");
      refreshTab();
    },
    onCloudLogout: async () => {
      if (state) {
        persistState(state);
        await pushCloudSave(state, true);
      }
      logoutAccount();
      localStorage.removeItem("l2_pixel_idle_v3");
      location.reload();
    },

    onEnterPvp: () => {
      const fighters = (state.heroes || []).filter(isArenaEligibleHero);
      if (!fighters.length) { showToast('Нужен хотя бы 1 Fighter или Mystic (гномы не участвуют)!'); return; }
      const canvas = document.getElementById('game-canvas');
  canvas?.addEventListener('pointerdown', (e) => {
    if (!pvpArena) return;
    const r = canvas.getBoundingClientRect();
    const dpr = pvpArena._dpr || 1;
    const px = (e.clientX - r.left) * ((canvas.width / dpr) / r.width);
    const py = (e.clientY - r.top) * ((canvas.height / dpr) / r.height);
    if (pvpArena.handleCanvasTap(px, py)) refreshTab();
  });
      document.body.classList.add('arena-mode');
      const aw = document.querySelector('.arena-wrap');
      if (aw) aw.style.height = Math.min(Math.floor(window.innerHeight * 0.62), Math.max(180, window.innerHeight - 160)) + 'px';
      if (canvas) { canvas.height = 360; canvas.style.height = ''; }
      pvpArena = new PvpArenaEngine(canvas, assets, state, (res) => { pushCloudSave(state, true);
        persistState(state);
        renderHeroBar();
        updateHud();
        refreshTab();
        if (res.won) {
          showModal('🏆 ПОБЕДА НА ПвП АРЕНЕ!', `Награда: <b style="color:var(--gold);">+${res.adena.toLocaleString()} Adena</b> и <b style="color:#38bdf8;">+${res.spEach.toLocaleString()} SP</b> каждому бойцу.<br>Рейтинг: <b style="color:#4ade80;">${res.rating} (+25)</b>`, 'Забрать');
        } else {
          const lossTxt = (res.losses || []).map(l => `• <b>${l.name}</b>: -${l.lost.toLocaleString()} EXP (Lv.${l.lvl})`).join('<br>');
          showModal('☠ ПОРАЖЕНИЕ НА ПвП АРЕНЕ', `Рейтинг: <b>${res.rating} (-15)</b>.<br><div style="margin-top:6px;font-size:11px;color:#f87171;">Штраф смерти (-100% EXP / -1 LVL) всем участникам:<br>${lossTxt}</div>`, 'Принять');
        }
      });
      refreshTab();
    },
    onExitPvp: () => {
      document.body.classList.remove('arena-mode');
      pvpArena = null;
      setArenaUiMode(false);
      const wrap = document.querySelector('.arena-wrap');
      if (wrap) {
        const sh = parseInt(localStorage.getItem('l2_arena_height') || '0', 10);
        wrap.style.height = (sh >= 80 && sh <= 280) ? (sh + 'px') : '190px';
      }
      const cv = document.getElementById('game-canvas');
      if (cv) {
        cv.width = 360;
        cv.height = 230;
        cv.style.width = '100%';
        cv.style.height = '100%';
        const ctx = cv.getContext('2d');
        if (ctx) ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      if (combat) {
        combat.update(0.016);
        combat.render();
      }
      updateHud();
      renderHeroBar();
      refreshTab();
    },
    onUpdate: syncAll,
    onStateChange: syncAll,
    onSkillsChanged: syncAll,
    onSwitchHero: handleSwitchHero,
    onOpenHire: openHireModal,
    onToast: showToast,
    onZoneChange: () => {
      state.isSitting = false;
      saveRootToActiveHero(state);
      if (combat) combat.resetZone();
      renderHeroBar();
      updateHud();
      refreshTab();
      persistState(state);
    },
    onSpawnBoss: () => {
      if (combat && combat.spawnBoss()) {
        activeTab = 'log';
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'log'));
        refreshTab();
      }
    }
  });
}

function updateHud() {
  if (!state) return;
  const stats = calculateHeroStats(state, ITEMS);
  const cls = BASE_CLASSES[state.classId] || BASE_CLASSES.fighter;
  const zone = ZONES.find(z => z.id === state.zoneId) || ZONES[0];
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el && el.textContent !== val) el.textContent = val; };
  setTxt('ui-name', (state.name && state.name !== 'Hero') ? state.name : cls.shortName);
  setTxt('ui-lvl', String(state.level));
  setTxt('ui-class', `${(state.sp || 0).toLocaleString()} SP`);
  setTxt('ui-adena', state.adena.toLocaleString());
  document.getElementById('ui-zone-name').textContent = `${zone.city}: ${zone.name}`;

  const stopBtn = document.getElementById('btn-stop-exp');
  if (stopBtn) {
    stopBtn.classList.toggle('stopped', !!state.stopExp);
    stopBtn.textContent = state.stopExp ? 'STOP' : 'EXP';
  }

  const hpPct = Math.min(100, Math.max(0, (state.hp / stats.maxHp) * 100));
  const mpPct = Math.min(100, Math.max(0, (state.mp / stats.maxMp) * 100));
  const nextExp = expForNextLevel(state.level);
  const expPct = Math.min(100, Math.max(0, (state.exp / nextExp) * 100));
  document.getElementById('bar-hp').style.width = hpPct + '%';
  document.getElementById('txt-hp').textContent = `${Math.floor(state.hp)}/${stats.maxHp}`;
  document.getElementById('bar-mp').style.width = mpPct + '%';
  document.getElementById('txt-mp').textContent = `${Math.floor(state.mp)}/${stats.maxMp}`;
  document.getElementById('bar-exp').style.width = expPct + '%';
  document.getElementById('txt-exp').textContent = state.stopExp
    ? `EXP ЗАМОРОЖЕН (${expPct.toFixed(1)}%)`
    : `${state.exp}/${nextExp} (${expPct.toFixed(1)}%)`;

  document.getElementById('cnt-ss').textContent = getItemCount(state, 'ss_ng');
  document.getElementById('cnt-sps').textContent = getItemCount(state, 'sps_ng');
  document.getElementById('btn-ss').classList.toggle('active', !!state.autoSs);
  document.getElementById('btn-sps').classList.toggle('active', !!state.autoSps);
  document.getElementById('btn-rest').classList.toggle('active', !!state.isSitting);

  const fmtTime = (sec) => sec >= 3600 ? (sec / 3600).toFixed(1) + 'ч' : (sec >= 60 ? Math.ceil(sec / 60) + 'м' : Math.ceil(sec) + 'с');
  const petBtn = document.getElementById('btn-pet');
  const petTxt = document.getElementById('txt-pet');
  if (state.pet.activeTimer > 0) {
    petBtn.classList.add('active');
    petBtn.classList.remove('on-cd');
    petTxt.textContent = fmtTime(state.pet.activeTimer);
  } else if (state.pet.cdTimer > 0) {
    petBtn.classList.remove('active');
    petBtn.classList.add('on-cd');
    petTxt.textContent = fmtTime(state.pet.cdTimer);
  } else {
    petBtn.classList.remove('active', 'on-cd');
    petTxt.textContent = 'Готов';
  }

  const cb = document.getElementById('cast-bar');
  if (cb && combat && combat.castInfo) {
    cb.classList.remove('idle', 'hidden');
    cb.classList.toggle('magic', !!combat.castInfo.isMagic);
    const pct = Math.min(100, Math.max(0, (1 - combat.castInfo.time / combat.castInfo.max) * 100));
    document.getElementById('cast-fill').style.width = pct + '%';
    document.getElementById('cast-txt').textContent = combat.castInfo.name;
  } else if (cb) {
    cb.classList.add('idle');
    cb.classList.remove('magic', 'hidden');
    document.getElementById('cast-fill').style.width = '0%';
    document.getElementById('cast-txt').textContent = 'Готов к бою';
  }

  if (combat) {
    for (const sk of Object.values(SKILLS)) {
      const cdEl = document.getElementById('cd-' + sk.id);
      const txtEl = document.getElementById('cdt-' + sk.id);
      if (!cdEl) continue;
      const rem = combat.skillCds[sk.id] || 0;
      cdEl.style.height = rem > 0 ? Math.min(100, (rem / sk.cooldown) * 100) + '%' : '0%';
      if (txtEl) txtEl.textContent = rem > 0 ? rem.toFixed(1) : '';
    }
  }
}

function startGame(loadedState) {
  state = loadedState;
  const offline = simulateOfflineProgress(state);
  const canvas = document.getElementById('game-canvas');
  combat = new CombatEngine(canvas, assets, state, (ev, data) => {
    if (ev === 'hero_dead') {
      showModal(
        'Персонаж погиб!',
        `Вас убил <b>${data?.killer || 'Монстр'}</b>.<br>Штраф смерти: <b style="color:#f87171;">-${(data?.penalty || 0).toLocaleString()} EXP (-100%${state.level >= 1 ? ', текущий Lv.' + state.level : ''})</b>.<br><span style="font-size:11px;color:var(--text-dim);">При смерти теряется 100% опыта и снижается уровень. Усильте экипировку или выберите более спокойный спот.</span>`,
        'В город (To Village)',
        () => {
          if (combat) combat.reviveInVillage();
          persistState(state);
          updateHud();
          refreshTab();
        }
      );
      return;
    }
    if (false || activeTab === 'inv' || activeTab === 'skills') refreshTab();
  });
  renderHeroBar();
  renderSkillBar();
  updateHud();
  refreshTab();
  if (offline) {
    const mins = Math.floor(offline.elapsedSec / 60);
    const deadWarn = (offline.deadHeroes && offline.deadHeroes.length) ? `<br><span style="color:#f87171;">Погибли в офлайне (фарм остановлен): <b>${offline.deadHeroes.join(', ')}</b></span>` : '';
    const lootList = Object.entries(offline.lootMap || {})
      .map(([id, cnt]) => `${ITEMS[id]?.name || id} x${cnt}`)
      .join(', ');
    showModal(
      'Офлайн прогресс отряда',
      `Время: <b>${mins} мин.</b> (Питомцы: <b>${offline.petMins || 0} мин.</b>)<br>Побеждено мобов: <b>${offline.kills}</b><br>EXP: <b>+${offline.totalExp}</b> | SP: <b>+${offline.totalSp || 0}</b> | Adena: <b>+${offline.totalAdena}</b>${deadWarn}${lootList ? `<br><div style="margin-top:6px;font-size:11px;color:#4ade80;">Добыча: ${lootList}</div>` : ''}`,
      'Забрать'
    );
  }
  lastSimTime = performance.now();
  requestAnimationFrame(loop);
}

let lastSimTime = performance.now();

function stepSimulation(rawDt) {
  if (!combat || !state) return;
  if (pvpArena) {
    const prevSec = Math.ceil(pvpArena.setupTimer);
    const prevPh = pvpArena.phase;
    pvpArena.update(Math.min(0.25, Math.max(0, rawDt)));
    if (pvpArena && prevPh !== pvpArena.phase) {
      const cv = document.getElementById('game-canvas');
      if (cv && pvpArena.phase === 'battle') { cv.style.height = ''; }
      refreshTab();
    } else if (pvpArena && pvpArena.phase === 'setup' && prevSec !== Math.ceil(pvpArena.setupTimer)) {
      refreshTab();
    }
    return;
  }
  let rem = Math.min(600, Math.max(0, rawDt));
  while (rem > 0.001) {
    const step = Math.min(0.1, rem);
    combat.update(step);
    tickBackgroundHeroes(state, step);
    rem -= step;
  }
}

setInterval(() => {
  if (!combat || !state) return;
  const now = performance.now();
  const dt = (now - lastSimTime) / 1000;
  if (dt >= 0.25) {
    lastSimTime = now;
    stepSimulation(dt);
    updateHud();
    saveAccum += dt;
    if (saveAccum >= 4) {
      saveAccum = 0;
      persistState(state);
      pushCloudSave(state, isCloudDirty());
    }
  }
}, 250);

document.addEventListener('visibilitychange', () => {
  if (!state) return;
  if (document.hidden) {
    persistState(state);
  } else {
    const nowPerf = performance.now();
    const hiddenSec = Math.max(0, (nowPerf - lastSimTime) / 1000);
    lastSimTime = nowPerf;
    lastFrame = nowPerf;
    if (hiddenSec <= 600) {
      // До 10 минут отсутствия: прокручиваем бой в реальном времени — весь дроп падает на землю!
      stepSimulation(hiddenSec);
    } else {
      const offline = simulateOfflineProgress(state);
      if (offline && offline.kills > 0) {
        const mins = Math.floor(offline.elapsedSec / 60);
        showToast(`Офлайн (${mins} мин): +${offline.kills} мобов, +${offline.totalAdena}a`);
      }
    }
    persistState(state);
    renderHeroBar();
    updateHud();
    refreshTab();
  }
});

function loop(now) {
  const dt = (now - lastSimTime) / 1000;
  lastSimTime = now;
  lastFrame = now;
  if (combat && state) {
    stepSimulation(dt);
    if (pvpArena) pvpArena.render();
    else combat.render();
    updateHud();

    logRefreshAccum += Math.min(0.5, dt);
    if (logRefreshAccum >= 0.9 && (false || activeTab === 'char')) {
      logRefreshAccum = 0;
      renderHeroBar();
      refreshTab();
    }
    saveAccum += Math.min(0.5, dt);
    if (saveAccum >= 4) {
      saveAccum = 0;
      persistState(state);
    }
  }
  requestAnimationFrame(loop);
}

async function init() {
  await initAssets();
  assets = { get: getSprite, getUrl: getIconSrc };
  document.getElementById('btn-ss').onclick = () => { if (state) { state.autoSs = !state.autoSs; persistState(state); } };
  document.getElementById('btn-sps').onclick = () => { if (state) { state.autoSps = !state.autoSps; persistState(state); } };
  document.getElementById('btn-rest').onclick = () => { if (state) { state.isSitting = !state.isSitting; persistState(state); } };
  document.getElementById('btn-stop-exp').onclick = () => {
    if (!state) return;
    state.stopExp = !state.stopExp;
    persistState(state);
    updateHud();
    showToast(state.stopExp ? 'Опыт заморожен (фарм SP и спойла)' : 'Получение опыта включено');
  };

  // Перетаскивание разделителя (#cast-bar) для изменения высоты арены боя
  const arenaWrap = document.querySelector('.arena-wrap');
  const castBar = document.getElementById('cast-bar');
  if (arenaWrap && castBar) {
    const savedH = parseInt(localStorage.getItem('l2_arena_height') || '0', 10);
    const initBottomReserve = document.body.classList.contains('arena-mode') ? 58 : 110;
    const initMaxH = Math.max(120, Math.floor(window.innerHeight - initBottomReserve));
    if (savedH >= 80 && savedH <= initMaxH) arenaWrap.style.height = savedH + 'px';

    let dragging = false;
    let startY = 0;
    let startH = 190;

    castBar.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      startH = arenaWrap.getBoundingClientRect().height;
      try { castBar.setPointerCapture(e.pointerId); } catch (_) {}
    });

    castBar.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const delta = e.clientY - startY;
      const topOffset = Math.max(0, Math.round(arenaWrap.getBoundingClientRect().top));
      const bottomReserve = document.body.classList.contains('arena-mode') ? 58 : 110;
      const maxAllowedH = Math.max(120, Math.floor(window.innerHeight - topOffset - bottomReserve));
      const nextH = Math.max(80, Math.min(maxAllowedH, Math.round(startH + delta)));
      arenaWrap.style.height = nextH + 'px';
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      const finalH = Math.round(arenaWrap.getBoundingClientRect().height);
      if (document.body.classList.contains('arena-mode')) localStorage.setItem('l2_pvp_arena_height', String(finalH));
      else localStorage.setItem('l2_arena_height', String(finalH));
      try { castBar.releasePointerCapture(e.pointerId); } catch (_) {}
    };

    castBar.addEventListener('pointerup', endDrag);
    castBar.addEventListener('pointercancel', endDrag);

    castBar.addEventListener('dblclick', () => {
      const curH = Math.round(arenaWrap.getBoundingClientRect().height);
      const nextH = curH > 130 ? 90 : 195;
      arenaWrap.style.height = nextH + 'px';
      localStorage.setItem('l2_arena_height', String(nextH));
    });
  }


  const btnFs = document.getElementById('btn-fullscreen');
  if (btnFs) {
    const updateFsBtn = () => {
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      btnFs.style.borderColor = isFs ? 'var(--gold)' : '';
      btnFs.style.color = isFs ? 'var(--gold)' : '';
    };
    btnFs.onclick = async () => {
      const docEl = document.documentElement;
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      try {
        if (!isFs) {
          if (docEl.requestFullscreen) await docEl.requestFullscreen();
          else if (docEl.webkitRequestFullscreen) await docEl.webkitRequestFullscreen();
          else showToast('Добавь сайт на экран «Домой» для полного экрана');
          window.scrollTo(0, 1);
        } else {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
        }
      } catch (_) {
        showToast('Полный экран: добавь страницу на экран «Домой»');
      }
      updateFsBtn();
    };
    document.addEventListener('fullscreenchange', updateFsBtn);
    document.addEventListener('webkitfullscreenchange', updateFsBtn);
  }

  document.getElementById('btn-pet').onclick = () => { if (combat && combat.summonPet()) { updateHud(); refreshTab(); } };
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.tab;
      refreshTab();
    };
  });
  window.addEventListener('beforeunload', () => { if (state) persistState(state); });
  const reconcileWithCloud = async (user) => {
    const cloudSave = await pullCloudSave();
    const localSave = loadState();
    const localValid = localSave && localSave.initialized && verifyLocalSaveIntegrity(localSave, user.id);

    if (cloudSave && cloudSave.initialized) {
      const cloudTs = cloudSave._serverTs || cloudSave.lastTick || 0;
      const localTs = localValid ? (localSave.lastTick || 0) : 0;
      // Облачный сейв берём только если локального нет/повреждён ИЛИ в облаке реально более свежий прогресс с другого устройства
      if (!localValid || (!isCloudDirty() && cloudTs > localTs + 15000)) {
        const normalized = ensureHeroesRoster(cloudSave);
        normalized._cloudUserId = user.id;
        saveState(normalized);
        startGame(normalized);
        return;
      }
    }

    if (localValid) {
      if (!state) startGame(localSave);
      pushCloudSave(state || localSave, true);
      return;
    }

    showClassSelect(async (classId, name) => {
      const f = createInitialState(classId, name);
      f._cloudUserId = user.id;
      persistState(f);
      startGame(f);
      pushCloudSave(f, true);
    });
  };

  const cachedUser = getCachedSessionUser();
  const cachedLocal = loadState();
  if (cachedUser && cachedLocal && cachedLocal.initialized && verifyLocalSaveIntegrity(cachedLocal, cachedUser.id)) {
    // Мгновенный старт игры без ожидания медленного коннекта!
    startGame(cachedLocal);
    restoreCloudSession().then((u) => { if (u) reconcileWithCloud(u); });
  } else {
    restoreCloudSession().then((user) => {
      if (user) {
        reconcileWithCloud(user);
      } else {
        showAuthScreen((u) => reconcileWithCloud(u));
      }
    });
  }
}

const boot = () => {
  try {
    init();
  } catch (err) {
    console.error('Boot error:', err);
    const body = document.getElementById('modal-body');
    const modal = document.getElementById('modal');
    if (body && modal) {
      body.innerHTML = '<div style="color:#f87171;">Ошибка запуска: ' + String(err?.message || err) + '</div>';
      modal.classList.remove('hidden');
    }
  }
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
