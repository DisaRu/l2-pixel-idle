import { getSquadArenaPower, getHeroArenaStats } from './arena.js?v=44';

const SUPABASE_URL = ['https://', 'uueprxedojukcjtsxdew', '.supabase.co'].join('');
const SUPABASE_KEY = 'sb_publishable_VH9P-EES5ZHTrYQe_3WXUg_VCVYzQyj';
const SESSION_KEY = 'l2_sb_session_v1';

let session = null;
let lastCloudSaveAt = 0;
let syncInFlight = false;
let cloudStatus = { online: false, mode: 'offline', email: null, lastSaved: null, error: null };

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


function loginToEmail(login) {
  const clean = String(login || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  if (clean.length < 3) throw new Error("Логин от 3 латинских символов или цифр");
  return `${clean}@l2idle.local`;
}
function emailToLogin(email) {
  if (!email) return null;
  return String(email).replace(/@l2idle\.local$/i, "");
}

function updateStatusFromSession() {
  const user = session?.user;
  if (user && session?.access_token) {
    cloudStatus.online = true;
    cloudStatus.mode = user.is_anonymous ? 'guest' : 'account';
    cloudStatus.email = emailToLogin(user.email);
    cloudStatus.error = null;
  } else {
    cloudStatus.online = false;
    cloudStatus.mode = 'offline';
    cloudStatus.email = null;
  }
}

async function sbFetch(path, options = {}, useUserToken = true) {
  const headers = {
    apikey: SUPABASE_KEY,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const token = useUserToken && session?.access_token ? session.access_token : SUPABASE_KEY;
  headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${SUPABASE_URL}${path}`, { ...options, headers });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (_) {}
  if (!res.ok) {
    const msg = json?.msg || json?.message || json?.error_description || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return json;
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
  return {
    nickname: (state.name && state.name !== 'Hero') ? state.name : (state.heroes?.[0]?.name || 'Hero'),
    combat_power: totalCp,
    max_level: maxLevel,
    squad
  };
}

export async function initCloudAuth() {
  try {
    loadSession();
    if (session?.access_token) {
      try {
        const user = await authRequest('/auth/v1/user', { method: 'GET' });
        if (user?.id) {
          session.user = user;
          saveSession(session);
          updateStatusFromSession();
          return user;
        }
      } catch (_) {
        saveSession(null);
      }
    }
    const anonData = await sbFetch('/auth/v1/signup', {
      method: 'POST',
      body: JSON.stringify({})
    }, false);
    if (anonData?.access_token && anonData?.user) {
      saveSession(anonData);
      updateStatusFromSession();
      return anonData.user;
    }
    throw new Error('Гостевой вход не вернул сессию');
  } catch (err) {
    cloudStatus.online = false;
    cloudStatus.error = err?.message || 'Ошибка подключения к Supabase';
    return null;
  }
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
      s._serverUpdatedAt = row.server_updated_at;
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
  if (!force && (syncInFlight || now - lastCloudSaveAt < 12000)) return false;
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

export async function linkEmailAccount(login, password) {
  const email = loginToEmail(login);
  if (!session?.access_token) await initCloudAuth();
  const updatedUser = await authRequest('/auth/v1/user', {
    method: 'PUT',
    body: JSON.stringify({ email, password })
  });
  if (updatedUser?.id) {
    session.user = updatedUser;
    saveSession(session);
    updateStatusFromSession();
  }
  return updatedUser;
}

export async function loginEmailAccount(login, password) {
  const email = loginToEmail(login);
  const data = await sbFetch('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }, false);
  if (!data?.access_token) throw new Error('Неверный email или пароль');
  saveSession(data);
  updateStatusFromSession();
  return await pullCloudSave();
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
