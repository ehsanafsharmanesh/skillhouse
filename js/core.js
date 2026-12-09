import { CONFIG, levelOf } from './data.js';

const K_USER = 'km_user';
const K_USERS = 'km_users';
const K_PROGRESS = 'km_progress';
const K_SAFE = 'km_safe';

export const Store = {
  get(k, d = null) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; }
  },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  del(k) { localStorage.removeItem(k); },

  user() { return this.get(K_USER); },
  setUser(u) { this.set(K_USER, u); },
  clearUser() { this.del(K_USER); },

  users() { return this.get(K_USERS, []); },
  upsertUser(u) {
    const list = this.users();
    const i = list.findIndex(x => x.id === u.id);
    if (i >= 0) list[i] = { ...list[i], ...u }; else list.push(u);
    this.set(K_USERS, list);
  },

  progress() { return this.get(K_PROGRESS, {}); },
  setProgress(p) { this.set(K_PROGRESS, p); },
  getRoomProgress(roomId) { return this.progress()[roomId] || {}; },
  markMission(roomId, missionId, payload = {}) {
    const p = this.progress();
    if (!p[roomId]) p[roomId] = {};
    p[roomId][missionId] = { done: true, at: Date.now(), ...payload };
    this.set(K_PROGRESS, p);
  },
  isMissionDone(roomId, missionId) {
    const p = this.progress()[roomId];
    return !!(p && p[missionId] && p[missionId].done);
  },

  safeEntries() { return this.get(K_SAFE, []); },
  addSafeEntry(text) {
    const list = this.safeEntries();
    list.unshift({ text, at: Date.now() });
    this.set(K_SAFE, list);
  },
  removeSafeEntry(at) {
    this.set(K_SAFE, this.safeEntries().filter(x => x.at !== at));
  }
};

function hashPin(pin) {
  let h = 0;
  for (let i = 0; i < pin.length; i++) {
    h = (h << 5) - h + pin.charCodeAt(i);
    h |= 0;
  }
  return 'h' + Math.abs(h).toString(36);
}

export const Auth = {
  current() { return Store.user(); },

  async register({ name, pin, age, city }) {
    const users = Store.users();
    if (users.some(u => u.name === name)) throw new Error('این نام قبلاً ثبت شده');
    if (!pin || pin.length < 4) throw new Error('رمز حداقل ۴ رقم');
    const user = {
      id: 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name, age: Number(age) || null, city: city || '',
      pinHash: hashPin(pin),
      score: 0, coins: 0,
      avatar: 'fox',
      ownedAvatars: ['fox'],
      createdAt: Date.now(),
      lastSeen: Date.now()
    };
    Store.upsertUser(user);
    Store.setUser(user);
    return user;
  },

  async login({ name, pin }) {
    const users = Store.users();
    const u = users.find(x => x.name === name);
    if (!u) throw new Error('کاربری با این نام پیدا نشد');
    if (u.pinHash !== hashPin(pin)) throw new Error('رمز اشتباه است');
    u.lastSeen = Date.now();
    Store.upsertUser(u);
    Store.setUser(u);
    return u;
  },

  logout() {
    Store.clearUser();
    location.hash = '#/login';
  },

  update(patch) {
    const u = Store.user();
    if (!u) return;
    Object.assign(u, patch);
    Store.setUser(u);
    Store.upsertUser(u);
    return u;
  }
};

export const Scoring = {
  levelOf,

  addPoints(points, coins = 0) {
    const u = Store.user();
    if (!u) return null;
    const before = levelOf(u.score).index;
    u.score = (u.score || 0) + points;
    u.coins = (u.coins || 0) + coins;
    Store.setUser(u);
    Store.upsertUser(u);
    const after = levelOf(u.score).index;
    return { points, coins, levelUp: after > before, newLevel: after > before ? levelOf(u.score) : null };
  },

  completeMission(roomId, mission) {
    const firstTime = !Store.isMissionDone(roomId, mission.id);
    Store.markMission(roomId, mission.id, { points: mission.points });
    if (!firstTime) return { repeated: true };
    return Scoring.addPoints(mission.points, Math.round(mission.points / 2));
  },

  roomProgress(roomId, totalMissions) {
    const p = Store.getRoomProgress(roomId);
    const done = Object.values(p).filter(m => m.done).length;
    return { done, total: totalMissions, ratio: totalMissions ? done / totalMissions : 0 };
  },

  weekStats() {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const p = Store.progress();
    const missions = [];
    let points = 0;
    Object.entries(p).forEach(([roomId, room]) => {
      Object.entries(room).forEach(([mid, d]) => {
        if (d.done && d.at >= weekAgo) {
          missions.push({ roomId, mid, at: d.at, points: d.points || 0 });
          points += d.points || 0;
        }
      });
    });
    return { missions, points, count: missions.length };
  }
};

export const Api = {
  async call(action, payload = {}) {
    if (!CONFIG.apiUrl || CONFIG.apiUrl.includes('REPLACE')) {
      return { ok: true, offline: true, data: null };
    }
    try {
      const res = await fetch(CONFIG.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, ...payload })
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: 'offline', message: e.message };
    }
  },

  async syncProgress() {
    const u = Store.user();
    if (!u) return;
    return this.call('saveProgress', {
      id: u.id, name: u.name, age: u.age, city: u.city,
      score: u.score, coins: u.coins,
      progress: JSON.stringify(Store.progress())
    });
  },

  async getUsers(token) {
    return this.call('getUsers', { token });
  },

  async deleteUser(id, token) {
    return this.call('deleteUser', { id, token });
  }
};