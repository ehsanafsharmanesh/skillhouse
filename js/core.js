import { CONFIG, levelOf } from './data.js';

const K_USER = 'km_user';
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

  progress() { return this.get(K_PROGRESS, {}); },
  setProgress(p) { this.set(K_PROGRESS, p); },
  getRoomProgress(roomId) { return this.progress()[roomId] || {}; },
  markMission(roomId, missionId, payload = {}) {
    const p = this.progress();
    if (!p[roomId]) p[roomId] = {};
    p[roomId][missionId] = { done: true, at: Date.now(), ...p[roomId][missionId], ...payload };
    this.set(K_PROGRESS, p);
  },
  isMissionDone(roomId, missionId) {
    const p = this.progress()[roomId];
    return !!(p && p[missionId] && p[missionId].done);
  },
  getMission(roomId, missionId) {
    const p = this.progress()[roomId];
    return (p && p[missionId]) || null;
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

const PIN_RE = /^[a-zA-Z0-9]{4,}$/;
export function isValidPin(pin) { return PIN_RE.test(pin); }
export function isValidUsername(u) { return /^[a-zA-Z0-9]{2,20}$/.test(u); }
export function isPersianText(t) { return /^[\u0600-\u06FF\s\u200c]{2,}$/.test(t); }
export function isValidPhone(p) { return /^0?9\d{9}$/.test(p); }

export const Auth = {
  current() { return Store.user(); },

  async register({ firstName, lastName, phone, age, city, school, pin }) {
    if (!isPersianText(firstName)) throw new Error('نام باید فارسی باشد');
    if (!isPersianText(lastName)) throw new Error('نام خانوادگی باید فارسی باشد');
    if (!isValidPhone(phone)) throw new Error('شماره تلفن معتبر نیست (مثل ۰۹۱۲۱۲۳۴۵۶۷)');
    if (!isValidPin(pin)) throw new Error('رمز باید حداقل ۴ کاراکتر انگلیسی یا عدد باشد');
    const res = await Api.call('register', {
      firstName, lastName, phone, age: Number(age) || null, city: city || '', school: school || '', pin
    });
    if (!res || !res.ok) throw new Error(res?.error || res?.message || 'ثبت‌نام ناموفق بود');
    const user = res.data;
    Store.setUser(user);
    return user;
  },

  async login({ username, pin }) {
    if (!isValidUsername(username)) throw new Error('نام کاربری نامعتبر');
    if (!isValidPin(pin)) throw new Error('رمز نامعتبر');
    const res = await Api.call('login', { username: username.toLowerCase(), pin });
    if (!res || !res.ok) {
      if (res && res.error === 'not_found') throw new Error('کاربری با این نام کاربری پیدا نشد');
      if (res && res.error === 'wrong_pin') throw new Error('رمز اشتباه است');
      throw new Error(res?.error || 'ورود ناموفق بود');
    }
    Store.setUser(res.data);
    if (res.data.progress) {
      try { Store.setProgress(JSON.parse(res.data.progress)); } catch {}
    }
    return res.data;
  },

  logout() {
    Store.clearUser();
    Store.setProgress({});
    location.hash = '#/login';
  },

  update(patch) {
    const u = Store.user();
    if (!u) return;
    Object.assign(u, patch);
    Store.setUser(u);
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
    const after = levelOf(u.score).index;
    return { points, coins, levelUp: after > before, newLevel: after > before ? levelOf(u.score) : null };
  },

  completeMission(roomId, mission, answers = null) {
    const firstTime = !Store.isMissionDone(roomId, mission.id);
    const payload = { points: mission.points };
    if (answers) payload.answers = answers;
    Store.markMission(roomId, mission.id, payload);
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
      return { ok: false, error: 'api_not_configured' };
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
      id: u.id,
      score: u.score || 0, coins: u.coins || 0,
      avatar: u.avatar || 'fox',
      ownedAvatars: JSON.stringify(u.ownedAvatars || ['fox']),
      progress: JSON.stringify(Store.progress())
    });
  },

  async updateProfile(patch) {
    const u = Store.user();
    if (!u) return;
    const res = await this.call('updateProfile', { id: u.id, ...patch });
    if (res && res.ok) {
      Object.assign(u, patch);
      Store.setUser(u);
    }
    return res;
  },

  async getUsers(token) { return this.call('getUsers', { token }); },
  async deleteUser(id, token) { return this.call('deleteUser', { id, token }); }
};
