import { getSquadArenaPower, getHeroArenaStats } from './arena.js?v=48';

const SUPABASE_URL = "https://l2-api.napdf213.workers.dev";
const SUPABASE_KEY = 'sb_publishable_VH9P-EES5ZHTrYQe_3WXUg_VCVYzQyj';
const SESSION_KEY = 'l2_sb_session_v1';

let session = null;
let lastCloudSaveAt = 0;
let syncInFlight = false;
let cloudStatus = { online: false, login: null, lastSaved: null, error: null };

function loginToEmail(login) {
  const clean = String(login || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (clean.length < 3) throw new Error('Логин: минимум 3 латинских буквы или цифры');
  return `${clean}@l2idle.local`;
}

function emailToLogin(email) {
  if (!email) return null;
  return String(email).replace(/@l2idle\.local$/i, '');
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    session = raw ? JSON.parse(raw) : null;
  } catch (_) {
    session = null;
  }
}

function saveSession(newSess) {
  session = newSess;
  try {
    if (newSess) localStorage.setItem(SESSION_KEY, JSON.stringify(newSess));
    else localStorage.removeItem(SESSION_KEY);
  } catch (_) {}
}

function updateStatusFromSession() {
  const user = session?.user;
  if (user && session?.access_token) {
    cloudStatus.online = true;
    cloudStatus.login = emailToLogin(user.email) || user.id.slice(0, 8);
    cloudStatus.error = null;
  } else {
    cloudStatus.online = false;
    cloudStatus.login = null;
  }
}

async function sbFetch(path, options = {}, useUserToken = true) {
  const headers = {
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  const token = useUserToken && session?.access_token ? session.access_token : SUPABASE_KEY;
  headers.Authorization = `Bearer ${token}`;

  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 6500);
      let res;
      try {
        res = await fetch(`${SUPABASE_URL}${path}`, { ...options, headers, signal: ctrl.signal });
      } finally {
        clearTimeout(tid);
      }
      const text = await res.text();
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch (_) {}
      if (!res.ok) {
        let msg = json?.msg || json?.message || json?.error_description || `HTTP ${res.status}`;
        if (msg.includes("Invalid login credentials")) msg = "Неверный логин или пароль";
        if (msg.includes("Email not confirmed")) msg = "В Supabase нужно выключить Confirm Email";
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      return json;
    } catch (err) {
      lastErr = err;
      if (err.status && err.status >= 400 && err.status < 500) throw err;
      if (attempt < 2) await new Promise(r => setTimeout(r, 350 * (attempt + 1)));
    }
  }
  throw lastErr || new Error("Сетевой сбой, попробуй ещё раз");
}

async function refreshAccessToken() {
  if (!session?.refresh_token) return false;
  try {
    const data = await sbFetch('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: session.refresh_token })
    }, false);
    if (data?.access_token) {
      saveSession(data);
      updateStatusFromSession();
      return true;
    }
  } catch (_) {}
  return false;
}

async function authRequest(path, options = {}) {
  try {
    return await sbFetch(path, options, true);
  } catch (err) {
    if (err.status === 401 && await refreshAccessToken()) {
      return await sbFetch(path, options, true);
    }
    throw err;
  }
}


const DIRTY_KEY = "l2_cloud_dirty_v1";

function computeSaveSig(state, uid) {
  const raw = `${uid}|${state.adena || 0}|${state.sp || 0}|${state.level || 1}|${state.exp || 0}|${(state.heroes || []).map(h => h.level + ":" + h.exp).join(",")}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function markCloudDirty(state) {
  try {
    if (session?.user?.id && state) {
      state._cloudUserId = session.user.id;
      state._cloudSig = computeSaveSig(state, session.user.id);
    }
    localStorage.setItem(DIRTY_KEY, "1");
  } catch (_) {}
}

export function isCloudDirty() {
  try { return localStorage.getItem(DIRTY_KEY) === "1"; } catch (_) { return false; }
}

function clearCloudDirty() {
  try { localStorage.removeItem(DIRTY_KEY); } catch (_) {}
}

export function getCachedSessionUser() {
  if (!session) loadSession();
  return session?.access_token && session?.user ? session.user : null;
}

export function verifyLocalSaveIntegrity(state, uid) {
  if (!state || !uid) return false;
  if (state._cloudUserId && state._cloudUserId !== uid) return false;
  if (!state._cloudSig) return true;
  return state._cloudSig === computeSaveSig(state, uid);
}

export function getCloudStatus() {
  return { ...cloudStatus, userId: session?.user?.id || null };
}

export function sanitizeSavePayload(state) {
  const safe = JSON.parse(JSON.stringify(state));
  safe.adena = Math.max(0, Math.min(999_999_999_999, Math.floor(Number(safe.adena) || 0)));
  safe.sp = Math.max(0, Math.min(999_999_999, Math.floor(Number(safe.sp) || 0)));
  if (Array.isArray(safe.heroes)) {
    for (const h of safe.heroes) {
      h.level = Math.max(1, Math.min(85, Math.floor(Number(h.level) || 1)));
      h.exp = Math.max(0, Math.floor(Number(h.exp) || 0));
      if (h.statUpgrades) {
        for (const k of Object.keys(h.statUpgrades)) {
          h.statUpgrades[k] = Math.max(0, Math.min(5000, Math.floor(Number(h.statUpgrades[k]) || 0)));
        }
      }
    }
  }
  if (Array.isArray(safe.inventory)) {
    for (const it of safe.inventory) {
      it.count = Math.max(1, Math.min(999_999, Math.floor(Number(it.count) || 1)));
      if (it.enchant !== undefined) {
        it.enchant = Math.max(0, Math.min(25, Math.floor(Number(it.enchant) || 0)));
      }
    }
  }
  return safe;
}

export function buildDefenderSnapshot(state) {
  const { totalCp, topList } = getSquadArenaPower(state);
  const squad = topList.map(({ hero, cp }) => {
    const st = getHeroArenaStats(state, hero);
    return {
      id: hero.id,
      name: hero.name,
      classId: hero.classId,
      level: hero.level,
      cp,
      stats: {
        maxHp: st.maxHp,
        maxMp: st.maxMp,
        pAtk: st.pAtk,
        mAtk: st.mAtk,
        pDef: st.pDef,
        mDef: st.mDef,
        critRate: st.critRate,
        atkSpd: st.atkSpd,
        castSpd: st.castSpd
      },
      skills: hero.skills || {}
    };
  });
  const maxLevel = (state.heroes || []).reduce((m, h) => Math.max(m, h.level || 1), state.level || 1);
  const accountLogin = cloudStatus.login;
  const heroName = (state.name && state.name !== 'Hero') ? state.name : (state.heroes?.[0]?.name || 'Hero');
  return {
    nickname: accountLogin ? `${accountLogin} (${heroName})` : heroName,
    combat_power: totalCp,
    max_level: maxLevel,
    squad
  };
}

export async function restoreCloudSession() {
  loadSession();
  if (!session?.access_token || !session?.user) return null;
  updateStatusFromSession();
  try {
    const user = await authRequest("/auth/v1/user", { method: "GET" });
    if (user?.id) {
      session.user = user;
      saveSession(session);
      updateStatusFromSession();
      return user;
    }
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      saveSession(null);
      updateStatusFromSession();
      return null;
    }
    // При временном сетевом лаге оставляем локальную кэш-сессию, чтобы игрок не вылетал
    return session.user;
  }
  return session.user;
}

export async function registerAccount(login, password) {
  const email = loginToEmail(login);
  if (!password || String(password).length < 6) {
    throw new Error('Пароль: минимум 6 символов');
  }
  const data = await sbFetch('/auth/v1/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }, false);
  if (!data?.access_token || !data?.user) {
    throw new Error('Проверь, что в Supabase выключен Confirm Email');
  }
  saveSession(data);
  updateStatusFromSession();
  return data.user;
}

export async function loginAccount(login, password) {
  const email = loginToEmail(login);
  if (!password) throw new Error('Введи пароль');
  const data = await sbFetch('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }, false);
  if (!data?.access_token || !data?.user) {
    throw new Error('Неверный логин или пароль');
  }
  saveSession(data);
  updateStatusFromSession();
  return data.user;
}

export function logoutAccount() {
  saveSession(null);
  cloudStatus = { online: false, login: null, lastSaved: null, error: null };
}

export async function pullCloudSave() {
  const uid = session?.user?.id;
  if (!uid) return null;
  try {
    const rows = await authRequest(`/rest/v1/player_saves?user_id=eq.${uid}&select=save_data,arena_rating,server_updated_at`, {
      method: 'GET'
    });
    const row = Array.isArray(rows) ? rows[0] : null;
    if (row?.save_data) {
      const s = row.save_data;
      s.pvpRating = row.arena_rating ?? s.pvpRating ?? 1000;
      if (row.server_updated_at) {
        const srvTs = Date.parse(row.server_updated_at);
        if (!Number.isNaN(srvTs) && srvTs > 0) { s.lastTick = srvTs; s._serverTs = srvTs; }
      }
      return s;
    }
    return null;
  } catch (err) {
    cloudStatus.error = err?.message || 'Ошибка загрузки сейва';
    return null;
  }
}

export async function pushCloudSave(state, force = false) {
  const uid = session?.user?.id;
  if (!uid || !state || !state.initialized) return false;
  const now = Date.now();
  if (!force && (syncInFlight || now - lastCloudSaveAt < 10000)) return false;
  syncInFlight = true;
  try {
    const cleanSave = sanitizeSavePayload(state);
    const snap = buildDefenderSnapshot(cleanSave);
    const arenaRating = Math.max(0, Math.floor(Number(cleanSave.pvpRating) || 1000));

    await authRequest('/rest/v1/player_saves?on_conflict=user_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        user_id: uid,
        nickname: snap.nickname,
        combat_power: snap.combat_power,
        max_level: snap.max_level,
        arena_rating: arenaRating,
        save_data: cleanSave,
        server_updated_at: new Date().toISOString()
      })
    });

    if (snap.squad.length > 0) {
      await authRequest('/rest/v1/arena_defenders?on_conflict=user_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          user_id: uid,
          nickname: snap.nickname,
          combat_power: snap.combat_power,
          arena_rating: arenaRating,
          squad_snapshot: snap.squad,
          updated_at: new Date().toISOString()
        })
      });
    }

    clearCloudDirty();
    state._cloudUserId = uid;
    state._cloudSig = computeSaveSig(state, uid);
    lastCloudSaveAt = now;
    cloudStatus.online = true;
    cloudStatus.lastSaved = new Date().toLocaleTimeString().slice(0, 5);
    cloudStatus.error = null;
    return true;
  } catch (err) {
    cloudStatus.error = err?.message || 'Ошибка синхронизации';
    return false;
  } finally {
    syncInFlight = false;
  }
}

export async function fetchCloudOpponents(targetCp, limit = 8) {
  const uid = session?.user?.id;
  if (!uid) return [];
  try {
    const minCp = Math.floor(targetCp * 0.75);
    const maxCp = Math.ceil(targetCp * 1.3);
    const rows = await authRequest(
      `/rest/v1/arena_defenders?user_id=neq.${uid}&combat_power=gte.${minCp}&combat_power=lte.${maxCp}&select=user_id,nickname,combat_power,arena_rating,squad_snapshot&limit=${limit}`,
      { method: 'GET' }
    );
    return Array.isArray(rows) ? rows : [];
  } catch (_) {
    return [];
  }
}

export async function fetchArenaLeaderboard(limit = 10) {
  try {
    const rows = await sbFetch(
      `/rest/v1/arena_defenders?select=nickname,combat_power,arena_rating&order=arena_rating.desc&limit=${limit}`,
      { method: 'GET' },
      true
    );
    return Array.isArray(rows) ? rows : [];
  } catch (_) {
    return [];
  }
}
