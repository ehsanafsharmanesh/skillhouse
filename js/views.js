import { CONFIG, AVATARS, SKILLS, GAMES, findSkill, findMission, levelOf } from './data.js';
import { Store, Auth, Scoring, Api, isValidPin, isValidUsername, isPersianText, isValidPhone } from './core.js';
import { toast, modal, closeModal, faNum, getTheme, toggleTheme, downloadCSV } from './ui.js';

const main = () => document.getElementById('app-main');

/* ورود */
export function renderLogin() {
  main().innerHTML = `
    <div class="login-wrap fade-in">
      <div class="login-hero">
        <div class="login-logo float">🏠</div>
        <h1>خانه مهارت</h1>
        <p>هر اتاق، یک مهارت</p>
      </div>
      <div class="card">
        <div class="tabs">
          <button class="tab active" data-tab="login">ورود</button>
          <button class="tab" data-tab="register">ثبت‌نام</button>
        </div>
        <form id="form-login" class="tab-panel">
          <div class="field"><label>نام کاربری</label><input name="username" dir="ltr" autocomplete="username" placeholder="sf1" /></div>
          <div class="field"><label>رمز عبور</label><input name="pin" type="password" dir="ltr" autocomplete="current-password" /></div>
          <button class="btn" type="submit">ورود به خانه</button>
        </form>
        <form id="form-register" class="tab-panel hidden">
          <div class="field"><label>نام</label><input name="firstName" autocomplete="given-name" /></div>
          <div class="field"><label>نام خانوادگی</label><input name="lastName" autocomplete="family-name" /></div>
          <div class="field"><label>شماره تلفن</label><input name="phone" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="09121234567" /></div>
          <div class="field"><label>سن</label><input name="age" type="number" min="8" max="99" /></div>
          <div class="field"><label>شهر</label><input name="city" /></div>
          <div class="field"><label>مدرسه</label><input name="school" /></div>
          <div class="field"><label>رمز عبور (حداقل ۴ کاراکتر انگلیسی/عدد)</label><input name="pin" type="password" dir="ltr" autocomplete="new-password" /></div>
          <button class="btn" type="submit">ساخت خانه من</button>
        </form>
      </div>
      <p class="login-credit">طراحی: ${CONFIG.designer}</p>
      <button id="install-btn" class="btn secondary hidden" style="margin-top:12px">📱 نصب روی دستگاه</button>
    </div>
  `;
  const tabs = document.querySelectorAll('.tab');
  const panels = { login: document.getElementById('form-login'), register: document.getElementById('form-register') };
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.toggle('active', x === t));
    Object.entries(panels).forEach(([k, p]) => p.classList.toggle('hidden', k !== t.dataset.tab));
  }));

  panels.login.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(panels.login);
    const btn = panels.login.querySelector('button');
    btn.disabled = true;
    try {
      const u = await Auth.login({ username: fd.get('username').trim(), pin: fd.get('pin') });
      toast('خوش آمدی ' + u.firstName, 'success');
      location.hash = '#/';
    } catch (err) { toast(err.message, 'error'); }
    btn.disabled = false;
  });

  panels.register.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(panels.register);
    const btn = panels.register.querySelector('button');
    btn.disabled = true;
    try {
      const u = await Auth.register({
        firstName: fd.get('firstName').trim(),
        lastName: fd.get('lastName').trim(),
        phone: fd.get('phone').trim(),
        age: fd.get('age'),
        city: fd.get('city').trim(),
        school: fd.get('school').trim(),
        pin: fd.get('pin')
      });
      modal(`
        <div style="text-align:center">
          <div style="font-size:44px;margin-bottom:8px">🎉</div>
          <h3 style="margin-bottom:8px">خوش آمدی!</h3>
          <p class="muted small">نام کاربری تو:</p>
          <div style="font-size:24px;font-weight:900;color:var(--primary-2);direction:ltr;margin:8px 0">${u.username}</div>
          <p class="muted small">این را حتماً یادداشت کن. با این نام کاربری و رمزت از هر دستگاهی می‌توانی وارد شوی.</p>
          <button class="btn" id="go-home" style="margin-top:16px">شروع</button>
        </div>
      `, { onMount: (m) => m.querySelector('#go-home').addEventListener('click', () => { closeModal(); location.hash = '#/'; }) });
    } catch (err) { toast(err.message, 'error'); }
    btn.disabled = false;
  });

  // بخش مربوط به دکمه نصب
  const installBtn = document.getElementById('install-btn');
  if (window.__deferredPrompt) installBtn.classList.remove('hidden');
  installBtn.addEventListener('click', async () => {
    if (!window.__deferredPrompt) return;
    window.__deferredPrompt.prompt();
    await window.__deferredPrompt.userChoice;
    window.__deferredPrompt = null;
    installBtn.classList.add('hidden');
  });
}

/* خانه */
export function renderHome() {
  const u = Store.user();
  const total = SKILLS.reduce((a, s) => a + s.missions.length, 0);
  const done = SKILLS.reduce((a, s) => a + Scoring.roomProgress(s.id, s.missions.length).done, 0);
  const level = levelOf(u.score);
  const nextP = level.next ? Math.min(100, ((u.score - level.min) / (level.next.min - level.min)) * 100) : 100;
  main().innerHTML = `
    <div class="home-top card">
      <div class="home-top-row">
        <div class="avatar-big">${AVATARS.find(a => a.id === u.avatar)?.icon || '🦊'}</div>
        <div class="home-meta"><h2>${u.firstName || u.name || ''} ${u.lastName || ''}</h2><p class="muted">سطح: ${level.title}</p></div>
        <div class="coin-badge">🪙 ${faNum(u.coins)}</div>
      </div>
      <div class="stat-row">
        <div class="stat"><span>${faNum(u.score || 0)}</span><small>امتیاز</small></div>
        <div class="stat"><span>${faNum(done)}/${faNum(total)}</span><small>سکو</small></div>
        <div class="stat"><span>${faNum(Math.round(nextP))}%</span><small>تا سطح بعد</small></div>
      </div>
      <div class="progress-bar"><div style="width:${nextP}%"></div></div>
    </div>
    <h3 class="section-title">اتاق‌های خانه</h3>
    <div id="rooms-grid" class="rooms-grid"></div>
  `;
  const grid = document.getElementById('rooms-grid');
  SKILLS.forEach((s, i) => {
    const pr = Scoring.roomProgress(s.id, s.missions.length);
    const card = document.createElement('div');
    card.className = 'card room-card';
    card.style.animation = `fadeInUp 0.4s ${i * 0.03}s both`;
    if (pr.ratio === 1) card.style.borderColor = s.color;
    card.innerHTML = `
      <span class="room-icon">${s.icon}</span>
      <h3>${s.name}</h3>
      <p>${s.desc}</p>
      <div class="progress-bar"><div style="width:${pr.ratio * 100}%; background:linear-gradient(90deg, ${s.color}, var(--accent))"></div></div>
      <div class="room-footer"><small>${faNum(pr.done)} از ${faNum(pr.total)}</small>${pr.ratio === 1 ? '<small style="color:var(--accent)">✓ کامل</small>' : ''}</div>
    `;
    card.addEventListener('click', () => location.hash = `#/room/${s.id}`);
    grid.appendChild(card);
  });
}

/* اتاق */
export function renderRoom(params) {
  const skill = findSkill(params.id);
  if (!skill) { main().innerHTML = '<div class="card">اتاق یافت نشد</div>'; return; }
  const pr = Scoring.roomProgress(skill.id, skill.missions.length);
  main().innerHTML = `
    <div class="card" style="border-color:${skill.color}55">
      <div class="room-header">
        <span class="room-icon-lg">${skill.icon}</span>
        <div><h2>${skill.name}</h2><p class="muted small">${skill.desc}</p></div>
      </div>
      <div class="progress-bar"><div style="width:${pr.ratio * 100}%; background:linear-gradient(90deg,${skill.color},var(--accent))"></div></div>
      <p class="muted small" style="margin-top:8px">${faNum(pr.done)} از ${faNum(pr.total)} سکو تکمیل شده</p>
    </div>
    <h3 class="section-title">سکوهای این اتاق</h3>
    <div id="missions-list"></div>
  `;
  const list = document.getElementById('missions-list');
  skill.missions.forEach((m, i) => {
    const done = Store.isMissionDone(skill.id, m.id);
    const prevDone = i === 0 || Store.isMissionDone(skill.id, skill.missions[i - 1].id);
    const locked = !prevDone && !done;
    const el = document.createElement('div');
    el.className = `mission-item ${done ? 'done' : ''} ${locked ? 'locked' : ''} ${m.type === 'game' ? 'mission-game' : 'mission-worksheet'}`;
    el.innerHTML = `
      <div class="mission-num">${done ? '✓' : m.type === 'game' ? '🎮' : faNum(i + 1)}</div>
      <div class="mission-body">
        <h4>${m.title} <span class="mission-tag">${m.type === 'game' ? 'بازی' : 'کاربرگ'}</span></h4>
        <p>${m.desc}</p>
      </div>
      <div class="coin-badge">+${faNum(m.points)}</div>
    `;
    if (!locked) el.addEventListener('click', () => location.hash = `#/mission/${skill.id}/${m.id}`);
    list.appendChild(el);
  });
}

/* مأموریت */
export function renderMission(params) {
  const skill = findSkill(params.room);
  const mission = findMission(params.room, params.mid);
  if (!skill || !mission) { main().innerHTML = '<div class="card">مأموریت یافت نشد</div>'; return; }

  if (mission.type === 'game') {
    main().innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:60px; margin:16px 0" class="float">${GAMES[mission.game].icon}</div>
        <h2>${mission.title}</h2>
        <p class="muted">${mission.desc}</p>
        <p class="coin-badge" style="margin:16px auto; display:inline-flex">+${faNum(mission.points)} امتیاز</p>
        <button class="btn" id="start-game">شروع بازی</button>
      </div>
    `;
    document.getElementById('start-game').addEventListener('click', () => {
      window.__currentMission = { skill: skill.id, mission };
      location.hash = `#/game/${mission.game}`;
    });
    return;
  }

  const prev = Store.getMission(skill.id, mission.id);
  const prevAnswers = prev && prev.answers ? prev.answers : {};
  const fields = mission.fields || [{ label: 'پاسخ تو', type: 'textarea', min: 10 }];
  const inputsHtml = fields.map((f, i) => {
    const def = typeof f === 'string' ? { label: f, type: 'text', min: 2 } : { type: 'text', min: 2, ...f };
    const val = prevAnswers[def.label] || '';
    if (def.type === 'textarea') {
      return `<div class="field"><label>${def.label}</label><textarea data-field="${def.label}" data-min="${def.min || 20}" placeholder="اینجا بنویس...">${val}</textarea></div>`;
    }
    return `<div class="field"><label>${def.label}</label><input type="text" data-field="${def.label}" data-min="${def.min || 2}" value="${val.replace(/"/g, '&quot;')}" /></div>`;
  }).join('');

  main().innerHTML = `
    <div class="card">
      <h2>${mission.title}</h2>
      <p class="muted small" style="margin-bottom:12px">${mission.desc}</p>
      ${prev && prev.done ? '<p class="muted small" style="color:var(--accent);margin-bottom:12px">✓ قبلاً تکمیل شده. می‌توانی پاسخ‌ها را ببینی یا ویرایش کنی.</p>' : ''}
      <p class="coin-badge" style="margin:0 0 12px; display:inline-flex">+${faNum(mission.points)} امتیاز</p>
      ${inputsHtml}
      <button class="btn" id="submit-mission" ${prev && prev.done ? 'disabled style="opacity:.6"' : ''}>${prev && prev.done ? '✓ ثبت شده' : 'ثبت و دریافت امتیاز'}</button>
    </div>
  `;

  const inputs = main().querySelectorAll('[data-field]');
  const submitBtn = document.getElementById('submit-mission');
  const checkFilled = () => {
    const allFilled = Array.from(inputs).every(inp => inp.value.trim().length >= Number(inp.dataset.min || 2));
    submitBtn.disabled = !allFilled;
  };
  inputs.forEach(inp => inp.addEventListener('input', checkFilled));
  checkFilled();

  submitBtn.addEventListener('click', () => {
    const answers = {};
    let ok = true;
    inputs.forEach(inp => {
      const v = inp.value.trim();
      const min = Number(inp.dataset.min || 2);
      if (v.length < min) { toast('همه فیلدها را کامل کن', 'error'); ok = false; return; }
      answers[inp.dataset.field] = v;
    });
    if (!ok) return;
    const r = Scoring.completeMission(skill.id, mission, answers);
    if (r.repeated) { toast('این سکو قبلاً تکمیل شده', 'info'); history.back(); return; }
    Api.syncProgress();
    if (r.levelUp) toast('🎉 سطح جدید: ' + r.newLevel.title, 'gold');
    else toast(`+${faNum(mission.points)} امتیاز`, 'success');
    setTimeout(() => history.back(), 700);
  });
}

/* پروفایل */
export function renderProfile() {
  const u = Store.user();
  const level = levelOf(u.score);
  const theme = getTheme();
  main().innerHTML = `
    <div class="card" style="text-align:center">
      <div class="avatar-big float" style="margin:0 auto 12px">${AVATARS.find(a => a.id === u.avatar)?.icon || '🦊'}</div>
      <h2>${u.firstName || ''} ${u.lastName || ''}</h2>
      <p class="muted">نام کاربری: <span dir="ltr" style="font-weight:700">${u.username || '—'}</span></p>
      <p class="muted">${level.title} · ${faNum(u.score || 0)} امتیاز · 🪙 ${faNum(u.coins || 0)}</p>
    </div>
    <h3 class="section-title">اطلاعات من</h3>
    <div class="card">
      <div id="info-view">
        <div class="profile-row"><span class="muted">تلفن:</span><span dir="ltr">${u.phone || '—'}</span></div>
        <div class="profile-row"><span class="muted">سن:</span><span>${u.age ? faNum(u.age) + ' سال' : '—'}</span></div>
        <div class="profile-row"><span class="muted">شهر:</span><span>${u.city || '—'}</span></div>
        <div class="profile-row"><span class="muted">مدرسه:</span><span>${u.school || '—'}</span></div>
        <button class="btn secondary" id="edit-profile-btn" style="margin-top:12px">✏️ ویرایش اطلاعات</button>
      </div>
    </div>
    <h3 class="section-title">آواتارها</h3>
    <div class="avatars-grid" id="avatars"></div>
    <h3 class="section-title">ابزارها</h3>
    <div class="card">
      <button class="btn secondary" id="report-btn" style="margin-bottom:8px">📊 گزارش هفتگی من</button>
      <button class="btn secondary" id="theme-btn">${theme === 'dark' ? '☀️ فعال‌سازی تم روشن' : '🌙 فعال‌سازی تم تاریک'}</button>
    </div>
    <div class="card"><button class="btn secondary" id="logout-btn" style="color:var(--danger)">خروج از حساب</button></div>
    <div class="card" style="text-align:center">
      <p class="muted small">${CONFIG.appName} · طراحی: ${CONFIG.designer}</p>
      <p class="muted small">نسخه ${faNum(CONFIG.version)}</p>
    </div>
  `;

  const grid = document.getElementById('avatars');
  AVATARS.forEach(a => {
    const owned = u.ownedAvatars.includes(a.id);
    const active = u.avatar === a.id;
    const el = document.createElement('div');
    el.className = `avatar-item ${active ? 'active' : ''}`;
    el.innerHTML = `<div class="avatar-icon">${a.icon}</div>${owned ? (active ? '<small>فعال</small>' : '<small>انتخاب</small>') : `<small class="coin-badge">🪙 ${faNum(a.price)}</small>`}`;
    el.addEventListener('click', () => {
      const user = Store.user();
      if (user.ownedAvatars.includes(a.id)) {
        Auth.update({ avatar: a.id });
        Api.syncProgress();
        toast('آواتار تغییر کرد', 'success');
        renderProfile();
      } else if (user.coins >= a.price) {
        Auth.update({ coins: user.coins - a.price, ownedAvatars: [...user.ownedAvatars, a.id], avatar: a.id });
        Api.syncProgress();
        toast('آواتار خریداری شد', 'gold');
        renderProfile();
      } else {
        toast('سکه کافی نداری', 'error');
      }
    });
    grid.appendChild(el);
  });

  document.getElementById('edit-profile-btn').addEventListener('click', () => openEditProfile(u));
  document.getElementById('report-btn').addEventListener('click', () => location.hash = '#/report');
  document.getElementById('theme-btn').addEventListener('click', () => { toggleTheme(); renderProfile(); });
  document.getElementById('logout-btn').addEventListener('click', () => Auth.logout());
}

function openEditProfile(u) {
  modal(`
    <h3 style="margin-bottom:12px">ویرایش اطلاعات</h3>
    <div class="field"><label>نام</label><input id="ep-firstName" value="${(u.firstName || '').replace(/"/g, '&quot;')}" /></div>
    <div class="field"><label>نام خانوادگی</label><input id="ep-lastName" value="${(u.lastName || '').replace(/"/g, '&quot;')}" /></div>
    <div class="field"><label>شماره تلفن</label><input id="ep-phone" dir="ltr" value="${u.phone || ''}" /></div>
    <div class="field"><label>سن</label><input id="ep-age" type="number" min="8" max="99" value="${u.age || ''}" /></div>
    <div class="field"><label>شهر</label><input id="ep-city" value="${(u.city || '').replace(/"/g, '&quot;')}" /></div>
    <div class="field"><label>مدرسه</label><input id="ep-school" value="${(u.school || '').replace(/"/g, '&quot;')}" /></div>
    <button class="btn" id="ep-save" style="margin-top:8px">ذخیره</button>
  `, { onMount: (m) => {
    m.querySelector('#ep-save').addEventListener('click', async () => {
      const patch = {
        firstName: m.querySelector('#ep-firstName').value.trim(),
        lastName: m.querySelector('#ep-lastName').value.trim(),
        phone: m.querySelector('#ep-phone').value.trim(),
        age: Number(m.querySelector('#ep-age').value) || null,
        city: m.querySelector('#ep-city').value.trim(),
        school: m.querySelector('#ep-school').value.trim()
      };
      if (!isPersianText(patch.firstName)) return toast('نام باید فارسی باشد', 'error');
      if (!isPersianText(patch.lastName)) return toast('نام خانوادگی باید فارسی باشد', 'error');
      if (patch.phone && !isValidPhone(patch.phone)) return toast('شماره تلفن معتبر نیست', 'error');
      const res = await Api.updateProfile(patch);
      if (!res || !res.ok) return toast('ذخیره ناموفق بود', 'error');
      Auth.update(patch);
      closeModal();
      toast('اطلاعات ذخیره شد', 'success');
      renderProfile();
    });
  }});
}

/* فضای خصوصی */
export function renderSafe() {
  const render = () => {
    const entries = Store.safeEntries();
    main().innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(0,229,160,0.06), var(--surface))">
        <div style="text-align:center;margin-bottom:12px">
          <div style="font-size:36px">🔐</div>
          <h3 style="margin-top:8px">فضای خصوصی من</h3>
        </div>
        <p class="muted small" style="line-height:1.9">این فضای امن تو برای یادداشت موارد خصوصی و احساساتت است. این یادداشت‌ها <strong>فقط روی همین دستگاه</strong> ذخیره می‌شوند و هرگز به سرور، مربی یا هیچ جای دیگری ارسال نمی‌شوند. نه در شیت ذخیره می‌شوند و نه در پنل مدیریت دیده می‌شوند.</p>
        <div class="field" style="margin-top:14px"><textarea id="safe-input" placeholder="هر چه در دلت است..."></textarea></div>
        <button class="btn" id="safe-save">ذخیره در دفتر خصوصی</button>
      </div>
      <h3 class="section-title">نوشته‌های تو</h3>
      <div id="safe-list"></div>
    `;
    const list = document.getElementById('safe-list');
    if (!entries.length) list.innerHTML = '<p class="report-empty">هنوز چیزی ننوشتی</p>';
    entries.forEach(e => {
      const el = document.createElement('div');
      el.className = 'card safe-entry';
      el.innerHTML = `<p>${e.text.replace(/</g, '&lt;')}</p><div class="safe-meta"><small>${new Date(e.at).toLocaleString('fa-IR')}</small><button class="safe-del" data-at="${e.at}">🗑</button></div>`;
      list.appendChild(el);
    });
    list.querySelectorAll('.safe-del').forEach(b => b.addEventListener('click', () => {
      Store.removeSafeEntry(Number(b.dataset.at));
      render();
    }));
    document.getElementById('safe-save').addEventListener('click', () => {
      const v = document.getElementById('safe-input').value.trim();
      if (!v) return toast('چیزی بنویس', 'error');
      Store.addSafeEntry(v);
      toast('در دفتر خصوصی ذخیره شد', 'success');
      render();
    });
  };
  render();
}

/* گزارش هفتگی */
export function renderReport() {
  const u = Store.user();
  const level = levelOf(u.score);
  const week = Scoring.weekStats();
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekRange = `${new Date(weekAgo).toLocaleDateString('fa-IR')} تا ${new Date().toLocaleDateString('fa-IR')}`;
  const perSkill = SKILLS.map(s => {
    const total = s.missions.length;
    const done = Scoring.roomProgress(s.id, total).done;
    const weekCount = s.missions.filter(m => Store.isMissionDone(s.id, m.id) && (Store.getRoomProgress(s.id)[m.id]?.at || 0) >= weekAgo).length;
    return { ...s, done, total, weekCount, ratio: total ? done / total : 0 };
  });
  const weekMissions = week.missions.map(x => {
    const skill = findSkill(x.roomId);
    const mission = skill?.missions.find(m => m.id === x.mid);
    return { skill, mission, at: x.at };
  }).sort((a, b) => b.at - a.at);
  main().innerHTML = `
    <div class="card report-header no-print">
      <div class="report-title">گزارش هفتگی خانه مهارت</div>
      <div class="report-user">${u.firstName || ''} ${u.lastName || ''}</div>
      <div class="report-date">${weekRange}</div>
    </div>
    <div class="card">
      <h3 class="section-title" style="margin-top:0">خلاصه‌ی هفته</h3>
      <div class="report-stats">
        <div class="report-stat"><b>${faNum(week.count)}</b><small>سکوی این هفته</small></div>
        <div class="report-stat"><b>${faNum(week.points)}</b><small>امتیاز این هفته</small></div>
        <div class="report-stat"><b>${level.title}</b><small>سطح فعلی</small></div>
      </div>
    </div>
    <div class="card">
      <h3 class="section-title" style="margin-top:0">پیشرفت در مهارت‌ها</h3>
      <table class="report-table">
        <thead><tr><th>مهارت</th><th>کل</th><th>این هفته</th><th></th></tr></thead>
        <tbody>${perSkill.map(s => `
          <tr><td>${s.icon} ${s.name}</td><td>${faNum(s.done)}/${faNum(s.total)}</td><td>${s.weekCount > 0 ? '+' + faNum(s.weekCount) : '—'}</td><td><span class="report-mini-bar"><div style="width:${s.ratio * 100}%"></div></span></td></tr>
        `).join('')}</tbody>
      </table>
    </div>
    <div class="card">
      <h3 class="section-title" style="margin-top:0">مأموریت‌های این هفته</h3>
      ${weekMissions.length ? `<ul class="report-missions">${weekMissions.map(w => `
        <li><span>${w.skill?.icon || '📌'}</span><span style="flex:1">${w.skill?.name} · ${w.mission?.title}</span><span class="muted small">${new Date(w.at).toLocaleDateString('fa-IR')}</span></li>
      `).join('')}</ul>` : '<p class="report-empty">این هفته هنوز سکویی تکمیل نشده</p>'}
    </div>
    <div class="card no-print"><button class="btn" id="report-print">🖨 چاپ / ذخیره PDF</button></div>
  `;
  document.getElementById('report-print').addEventListener('click', () => window.print());
}

/* پنل مدیریت */
let adminUsers = [];
let adminSearch = '';
let adminSort = 'score';
let adminFilter = 'all';
let adminOffline = false;

export async function renderAdmin() {
  const token = sessionStorage.getItem('km_admin_token');
  if (!token) {
    main().innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:48px; margin:16px 0">🔐</div>
        <h2>پنل مدیریت</h2>
        <p class="muted small">ورود ویژه‌ی مربی</p>
        <div class="field" style="margin-top:16px"><input id="admin-token" type="password" placeholder="توکن دسترسی" /></div>
        <button class="btn" id="admin-login">ورود</button>
      </div>
    `;
    document.getElementById('admin-login').addEventListener('click', async () => {
      const t = document.getElementById('admin-token').value.trim();
      if (!t) return toast('توکن را وارد کن', 'error');
      const btn = document.getElementById('admin-login');
      btn.disabled = true;
      const res = await Api.call('checkAdmin', { token: t });
      btn.disabled = false;
      if (res && res.ok) { sessionStorage.setItem('km_admin_token', t); renderAdmin(); }
      else toast(res?.offline ? 'اتصال به سرور برقرار نیست' : 'توکن اشتباه است', 'error');
    });
    document.getElementById('admin-token').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('admin-login').click(); });
    return;
  }
  main().innerHTML = '<div class="card"><p class="muted">در حال بارگذاری...</p></div>';
  const res = await Api.getUsers(token);
  if (res && res.ok && res.data) { adminUsers = res.data; adminOffline = false; }
  else if (res && res.error === 'forbidden') {
    sessionStorage.removeItem('km_admin_token');
    toast('نشست منقضی شده، دوباره وارد شو', 'info');
    return renderAdmin();
  }
  else { adminUsers = []; adminOffline = true; }
  renderAdminPanel();
}

function renderAdminPanel() {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const activeCount = adminUsers.filter(u => u.lastSeen && new Date(u.lastSeen).getTime() > weekAgo).length;
  const avg = adminUsers.length ? Math.round(adminUsers.reduce((a, u) => a + (Number(u.score) || 0), 0) / adminUsers.length) : 0;
  main().innerHTML = `
    <div class="admin-stats">
      <div class="admin-stat"><b>${faNum(adminUsers.length)}</b><small>شرکت‌کننده</small></div>
      <div class="admin-stat"><b>${faNum(avg)}</b><small>میانگین امتیاز</small></div>
      <div class="admin-stat"><b>${faNum(activeCount)}</b><small>فعال این هفته</small></div>
    </div>
    ${adminOffline ? '<div class="card"><p class="muted small">اتصال به شیت برقرار نیست.</p></div>' : ''}
    <div class="admin-toolbar">
      <input id="admin-search" placeholder="جستجوی نام، نام خانوادگی، نام کاربری یا شهر..." value="${adminSearch}" />
      <select id="admin-sort">
        <option value="score" ${adminSort === 'score' ? 'selected' : ''}>بالاترین امتیاز</option>
        <option value="name" ${adminSort === 'name' ? 'selected' : ''}>نام</option>
        <option value="date" ${adminSort === 'date' ? 'selected' : ''}>آخرین فعالیت</option>
        <option value="username" ${adminSort === 'username' ? 'selected' : ''}>نام کاربری</option>
      </select>
      <select id="admin-filter">
        <option value="all" ${adminFilter === 'all' ? 'selected' : ''}>همه</option>
        <option value="week" ${adminFilter === 'week' ? 'selected' : ''}>فعال این هفته</option>
        <option value="inactive" ${adminFilter === 'inactive' ? 'selected' : ''}>غیرفعال</option>
      </select>
      <button class="admin-export" id="admin-export">📥 خروجی CSV</button>
    </div>
    <div id="admin-list"></div>
    <div class="card" style="text-align:center; margin-top:16px">
      <button class="btn secondary small-btn" id="admin-logout">خروج از پنل مدیریت</button>
    </div>
  `;
  document.getElementById('admin-search').addEventListener('input', e => { adminSearch = e.target.value.trim(); renderAdminList(); });
  document.getElementById('admin-sort').addEventListener('change', e => { adminSort = e.target.value; renderAdminList(); });
  document.getElementById('admin-filter').addEventListener('change', e => { adminFilter = e.target.value; renderAdminList(); });
  document.getElementById('admin-export').addEventListener('click', () => {
    const list = filteredAdminUsers();
    const rows = [['نام کاربری', 'نام', 'نام خانوادگی', 'تلفن', 'سن', 'شهر', 'مدرسه', 'امتیاز', 'سکه', 'آخرین بازدید']];
    list.forEach(u => rows.push([u.username, u.firstName, u.lastName, u.phone, u.age || '', u.city || '', u.school || '', u.score || 0, u.coins || 0, u.lastSeen ? new Date(u.lastSeen).toLocaleDateString('fa-IR') : '']));
    downloadCSV(rows, 'khaneh-maharat-users.csv');
  });
  document.getElementById('admin-logout').addEventListener('click', () => { sessionStorage.removeItem('km_admin_token'); renderAdmin(); });
  renderAdminList();
}

function filteredAdminUsers() {
  let list = adminUsers.slice();
  if (adminSearch) {
    const q = adminSearch.toLowerCase();
    list = list.filter(u => [u.firstName, u.lastName, u.username, u.city, u.school].some(x => (x || '').toLowerCase().includes(q)));
  }
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  if (adminFilter === 'week') list = list.filter(u => u.lastSeen && new Date(u.lastSeen).getTime() > weekAgo);
  else if (adminFilter === 'inactive') list = list.filter(u => !u.lastSeen || new Date(u.lastSeen).getTime() <= weekAgo);
  if (adminSort === 'score') list.sort((a, b) => (b.score || 0) - (a.score || 0));
  else if (adminSort === 'name') list.sort((a, b) => ((a.firstName || '') + (a.lastName || '')).localeCompare((b.firstName || '') + (b.lastName || ''), 'fa'));
  else if (adminSort === 'date') list.sort((a, b) => new Date(b.lastSeen || 0) - new Date(a.lastSeen || 0));
  else if (adminSort === 'username') list.sort((a, b) => (a.username || '').localeCompare(b.username || ''));
  return list;
}

function renderAdminList() {
  const list = filteredAdminUsers();
  const box = document.getElementById('admin-list');
  if (!list.length) { box.innerHTML = '<p class="report-empty">نتیجه‌ای یافت نشد</p>'; return; }
  box.innerHTML = '';
  list.forEach(u => {
    const row = document.createElement('div');
    row.className = 'admin-user';
    const lastSeen = u.lastSeen ? new Date(u.lastSeen).toLocaleDateString('fa-IR') : '—';
    row.innerHTML = `
      <div class="avatar-sm">${AVATARS.find(a => a.id === u.avatar)?.icon || '🦊'}</div>
      <div class="info"><strong>${u.firstName || ''} ${u.lastName || ''}</strong><small dir="ltr">@${u.username || '—'} · ${u.city || ''} · آخرین: ${lastSeen}</small></div>
      <div class="coin-badge">${faNum(u.score || 0)}</div>
      <div class="actions">
        <button title="جزئیات" data-action="detail">👁</button>
        <button title="حذف" class="danger-btn" data-action="delete">🗑</button>
      </div>
    `;
    row.querySelector('[data-action="detail"]').addEventListener('click', () => showUserDetail(u));
    row.querySelector('[data-action="delete"]').addEventListener('click', () => deleteUser(u));
    box.appendChild(row);
  });
}

function showUserDetail(u) {
  let progress = {};
  try { progress = u.progress ? JSON.parse(u.progress) : {}; } catch {}
  const rows = SKILLS.map(s => {
    const roomP = progress[s.id] || {};
    const done = Object.values(roomP).filter(x => x.done).length;
    return `<tr><td>${s.icon} ${s.name}</td><td>${faNum(done)}/${faNum(s.missions.length)}</td></tr>`;
  }).join('');
  const hasDetail = Object.keys(progress).length > 0;
  modal(`
    <h3 style="margin-bottom:8px">${u.firstName || ''} ${u.lastName || ''}</h3>
    <p class="muted small" dir="ltr">@${u.username || '—'}</p>
    <p class="muted small">${u.city || ''} ${u.age ? '· ' + faNum(u.age) + ' سال' : ''} ${u.school ? '· ' + u.school : ''} ${u.phone ? '· ' + u.phone : ''}</p>
    <div class="report-stats" style="margin:14px 0">
      <div class="report-stat"><b>${faNum(u.score || 0)}</b><small>امتیاز</small></div>
      <div class="report-stat"><b>${faNum(u.coins || 0)}</b><small>سکه</small></div>
      <div class="report-stat"><b>${levelOf(u.score || 0).title}</b><small>سطح</small></div>
    </div>
    ${hasDetail ? `<table class="report-table"><thead><tr><th>مهارت</th><th>پیشرفت</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="report-empty">اطلاعات تفصیلی موجود نیست</p>'}
  `);
}

async function deleteUser(u) {
  if (!confirm(`حذف «${u.firstName} ${u.lastName}»؟ این کار قابل بازگشت نیست.`)) return;
  const token = sessionStorage.getItem('km_admin_token');
  if (!adminOffline) {
    const res = await Api.deleteUser(u.id, token);
    if (!res.ok) return toast('حذف از شیت ناموفق بود', 'error');
  }
  adminUsers = adminUsers.filter(x => x.id !== u.id);
  toast('کاربر حذف شد', 'success');
  renderAdminPanel();
}

export function registerViews(registerPage) {
  registerPage('login', renderLogin);
  registerPage('home', renderHome);
  registerPage('room', renderRoom);
  registerPage('mission', renderMission);
  registerPage('profile', renderProfile);
  registerPage('safe', renderSafe);
  registerPage('report', renderReport);
  registerPage('admin', renderAdmin);
}
