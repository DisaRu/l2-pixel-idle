import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { getSquadArenaPower, getHeroArenaStats, isArenaEligibleHero } from './arena.js?v=41';

const SUPABASE_URL = "https://uueprxedojukcjtsxdew.supabase.co";
const SUPABASE_KEY = 'sb_publishable_VH9P-EES5ZHTrYQe_3WXUg_VCVYzQyj';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUser = null;
let cloudSyncTimer = 0;
let lastCloudSaveAt = 0;
let syncInFlight = false;
let cloudStatus = { online: false, mode: 'offline', email: null, lastSaved: null, error: null };

export function getCloudStatus() {
  return { ...cloudStatus, userId: currentUser?.id || null };
}

// Базовая серверная/клиентская санитизация перед отправкой в облако (защита от некорректных/взломанных значений)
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
    const { data: sessData } = await supabase.auth.getSession();
    let user = sessData?.session?.user || null;
    if (!user) {
      const { data: anonData, error: anonErr } = await supabase.auth.signInAnonymously();
      if (anonErr) throw anonErr;
      user = anonData?.user || null;
    }
    currentUser = user;
    cloudStatus = {
      online: Boolean(user),
      mode: user?.is_anonymous ? 'guest' : (user ? 'account' : 'offline'),
      email: user?.email || null,
      lastSaved: cloudStatus.lastSaved,
      error: null
    };
    return currentUser;
  } catch (err) {
    cloudStatus.online = false;
    cloudStatus.error = err?.message || 'Ошибка подключения к облаку';
    return null;
  }
}

export async function pullCloudSave() {
  if (!currentUser) return null;
  try {
    const { data, error } = await supabase
      .from('player_saves')
      .select('save_data, arena_rating, server_updated_at')
      .eq('user_id', currentUser.id)
      .maybeSingle();
    if (error) throw error;
    if (data?.save_data) {
      const s = data.save_data;
      s.pvpRating = data.arena_rating ?? s.pvpRating ?? 1000;
      s._serverUpdatedAt = data.server_updated_at;
      return s;
    }
    return null;
  } catch (err) {
    cloudStatus.error = err?.message || 'Ошибка загрузки сейва';
    return null;
  }
}

export async function pushCloudSave(state, force = false) {
  if (!currentUser || !state || !state.initialized) return false;
  const now = Date.now();
  if (!force && (syncInFlight || now - lastCloudSaveAt < 12000)) return false;
  syncInFlight = true;
  try {
    const cleanSave = sanitizeSavePayload(state);
    const snap = buildDefenderSnapshot(cleanSave);
    const arenaRating = Math.max(0, Math.floor(Number(cleanSave.pvpRating) || 1000));

    const { error: saveErr } = await supabase.from('player_saves').upsert({
      user_id: currentUser.id,
      nickname: snap.nickname,
      combat_power: snap.combat_power,
      max_level: snap.max_level,
      arena_rating: arenaRating,
      save_data: cleanSave,
      server_updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (saveErr) throw saveErr;

    if (snap.squad.length > 0) {
      await supabase.from('arena_defenders').upsert({
        user_id: currentUser.id,
        nickname: snap.nickname,
        combat_power: snap.combat_power,
        arena_rating: arenaRating,
        squad_snapshot: snap.squad,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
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

// Привязка Email + Пароль к текущему гостевому аккаунту (без потери прогресса!)
export async function linkEmailAccount(email, password) {
  if (!currentUser) await initCloudAuth();
  const { data, error } = await supabase.auth.updateUser({ email, password });
  if (error) throw error;
  currentUser = data.user;
  cloudStatus.mode = 'account';
  cloudStatus.email = currentUser?.email || email;
  cloudStatus.error = null;
  return currentUser;
}

// Вход в существующий аккаунт (для переноса прогресса на другое устройство)
export async function loginEmailAccount(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  currentUser = data.user;
  cloudStatus.online = true;
  cloudStatus.mode = 'account';
  cloudStatus.email = currentUser?.email || email;
  cloudStatus.error = null;
  return await pullCloudSave();
}

// Поиск реальных отрядов других игроков из Supabase для ПвП Арены
export async function fetchCloudOpponents(targetCp, limit = 8) {
  if (!currentUser) return [];
  try {
    const minCp = Math.floor(targetCp * 0.75);
    const maxCp = Math.ceil(targetCp * 1.3);
    const { data, error } = await supabase
      .from('arena_defenders')
      .select('user_id, nickname, combat_power, arena_rating, squad_snapshot')
      .neq('user_id', currentUser.id)
      .gte('combat_power', minCp)
      .lte('combat_power', maxCp)
      .limit(limit);
    if (error) throw error;
    return data || [];
  } catch (_) {
    return [];
  }
}

export async function fetchArenaLeaderboard(limit = 10) {
  try {
    const { data, error } = await supabase
      .from("arena_defenders")
      .select("nickname, combat_power, arena_rating")
      .order("arena_rating", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  } catch (_) {
    return [];
  }
}
