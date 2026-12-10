import { Store, Scoring, Api } from './core.js';
import { findSkill } from './data.js';
import { toast, faNum } from './ui.js';

const appMain = () => document.querySelector('.app-main');

function finishGame() {
  const cm = window.__currentMission;
  if (cm) {
    const r = Scoring.completeMission(cm.skill, cm.mission);
    if (r && !r.repeated) {
      Api.syncProgress();
      if (r.levelUp) toast('🎉 سطح جدید: ' + r.newLevel.title, 'gold');
      else toast(`+${faNum(cm.mission.points)} امتیاز`, 'success');
    }
    const skill = findSkill(cm.skill);
    window.__currentMission = null;
    setTimeout(() => {
      if (skill) {
        const pr = Scoring.roomProgress(cm.skill, skill.missions.length);
        location.hash = pr.done === pr.total ? '#/' : `#/room/${cm.skill}`;
      } else {
        history.back();
      }
    }, 700);
    return;
  }
  history.back();
}

/* تنفس */
function setupBreathing() {
  appMain().innerHTML = `
    <div class="card" style="text-align:center">
      <h2>تنفس جعبه‌ای</h2>
      <p class="muted small">با دایره همراه شو: ۴ ثانیه دم، ۴ نگه‌داشتن، ۴ بازدم، ۴ نگه‌داشتن</p>
      <div class="breath-wrap"><div class="breath-circle" id="breath-circle"></div><div class="breath-label" id="breath-label">آماده</div></div>
      <button class="btn" id="breath-start" style="margin-top:24px">شروع</button>
      <p class="muted small" id="breath-count" style="margin-top:12px">۰ از ۴ چرخه</p>
    </div>
  `;
  const circle = document.getElementById('breath-circle');
  const label = document.getElementById('breath-label');
  const count = document.getElementById('breath-count');
  const startBtn = document.getElementById('breath-start');
  let cycles = 0;
  const phases = [['دم', 4000, 'scale(1.4)'], ['نگه‌داشتن', 4000, 'scale(1.4)'], ['بازدم', 4000, 'scale(0.7)'], ['نگه‌داشتن', 4000, 'scale(0.7)']];
  async function run() {
    startBtn.disabled = true;
    while (cycles < 4) {
      for (const [name, dur, scale] of phases) {
        label.textContent = name;
        circle.style.transition = `transform ${dur}ms ease-in-out`;
        circle.style.transform = scale;
        await new Promise(r => setTimeout(r, dur));
      }
      cycles++;
      count.textContent = `${['۰','۱','۲','۳','۴'][cycles]} از ۴ چرخه`;
    }
    label.textContent = 'آفرین!';
    finishGame();
  }
  startBtn.addEventListener('click', run);
}

/* چرخ هیجان */
function setupEmotionWheel() {
  const emotions = ['شادی', 'غم', 'خشم', 'ترس', 'آرامش', 'هیجان', 'دلتنگی', 'افتخار'];
  const colors = ['#7c5cff','#ff5c8a','#00e5a0','#ffc94a','#a48bff','#ff8a5c','#5cc9ff','#c95cff'];
  appMain().innerHTML = `
    <div class="card" style="text-align:center">
      <h2>چرخ هیجان</h2>
      <p class="muted small">چرخ را بچرخان و درباره‌ی احساسی که می‌آید بنویس</p>
      <div class="wheel-wrap"><div class="wheel-pointer">▼</div><div class="wheel" id="wheel"></div></div>
      <button class="btn" id="spin">چرخاندن</button>
      <div id="wheel-result" class="hidden">
        <div class="field" style="margin-top:16px">
          <label id="wheel-emotion-label"></label>
          <textarea id="wheel-answer" placeholder="آخرین باری که این احساس را داشتی کی بود؟"></textarea>
        </div>
        <button class="btn" id="wheel-save">ثبت</button>
      </div>
    </div>
  `;
  const wheel = document.getElementById('wheel');
  wheel.style.background = `conic-gradient(${emotions.map((e, i) => `${colors[i]} ${i * 45}deg ${(i + 1) * 45}deg`).join(',')})`;
  emotions.forEach((e, i) => {
    const angle = i * 45 + 22.5;
    const el = document.createElement('div');
    el.className = 'wheel-label';
    el.textContent = e;
    el.style.transform = `rotate(${angle}deg) translateY(-85px) rotate(-${angle}deg)`;
    wheel.appendChild(el);
  });
  let rotation = 0, spinning = false;
  document.getElementById('spin').addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    const spinBtn = document.getElementById('spin');
    spinBtn.disabled = true;
    rotation += 360 * (5 + Math.random() * 3);
    wheel.style.transition = 'transform 4s cubic-bezier(0.2, 0.9, 0.3, 1)';
    wheel.style.transform = `rotate(${rotation}deg)`;
    setTimeout(() => {
      const final = ((rotation % 360) + 360) % 360;
      const idx = Math.floor(((360 - final) % 360) / 45) % 8;
      const emotion = emotions[idx];
      document.getElementById('wheel-result').classList.remove('hidden');
      document.getElementById('wheel-emotion-label').textContent = 'درباره‌ی «' + emotion + '» بنویس:';
      spinning = false;
    }, 4200);
  });
  document.getElementById('wheel-save').addEventListener('click', () => {
    const v = document.getElementById('wheel-answer').value.trim();
    if (v.length < 20) return toast('کمی بیشتر بنویس (حداقل ۲۰ کاراکتر)', 'error');
    finishGame();
  });
}

/* حافظه */
function setupMemory() {
  const icons = ['🌟','🎯','🌱','🔥','💎','🎨','🎵','🧠'];
  const pairs = [...icons, ...icons].sort(() => Math.random() - 0.5);
  appMain().innerHTML = `
    <div class="card" style="text-align:center">
      <h2>پازل حافظه</h2>
      <p class="muted small">جفت‌ها را پیدا کن</p>
      <p class="muted small" id="memory-status">۰ جفت پیدا شده</p>
      <div class="memory-grid" id="memory-grid"></div>
    </div>
  `;
  const grid = document.getElementById('memory-grid');
  let first = null, lock = false, found = 0;
  pairs.forEach(icon => {
    const cell = document.createElement('button');
    cell.className = 'memory-cell';
    cell.innerHTML = `<span class="memory-face">?</span>`;
    cell.dataset.icon = icon;
    cell.addEventListener('click', () => {
      if (lock || cell.classList.contains('open') || cell.classList.contains('matched')) return;
      cell.classList.add('open');
      cell.querySelector('.memory-face').textContent = icon;
      if (!first) { first = cell; return; }
      if (first.dataset.icon === cell.dataset.icon) {
        first.classList.add('matched'); cell.classList.add('matched');
        first = null; found++;
        document.getElementById('memory-status').textContent = `${['۰','۱','۲','۳','۴','۵','۶','۷','۸'][found]} جفت پیدا شده`;
        if (found === 8) setTimeout(finishGame, 800);
      } else {
        lock = true;
        setTimeout(() => {
          first.classList.remove('open');
          first.querySelector('.memory-face').textContent = '?';
          cell.classList.remove('open');
          cell.querySelector('.memory-face').textContent = '?';
          first = null; lock = false;
        }, 800);
      }
    });
    grid.appendChild(cell);
  });
}

/* داستان */
function setupStory() {
  const prompts = [
    'دو دوست در مترو نشسته‌اند. یکی می‌گوید: «امروز حال خوبی ندارم...» داستان را ادامه بده.',
    'معلمی از تو می‌خواهد در جمع صحبت کنی. قلبت تند می‌زند. چه می‌کنی؟',
    'پیامی از یک دوست قدیمی می‌رسد که سال‌ها صحبت نکرده‌اید. چه می‌نویسی؟',
    'در یک مهمانی، کسی از تو می‌خواهد کاری کنی که دوست نداری. چه می‌گویی؟',
    'یک روز صبح از خواب بیدار می‌شوی و می‌فهمی یک مهارت جدید یاد گرفته‌ای. کدام مهارت؟'
  ];
  const prompt = prompts[Math.floor(Math.random() * prompts.length)];
  appMain().innerHTML = `
    <div class="card">
      <h2>داستان نیمه‌تمام</h2>
      <p class="muted">${prompt}</p>
      <div class="field" style="margin-top:16px"><label>داستان تو</label><textarea id="story-answer" placeholder="ادامه‌ی داستان را بنویس..." style="min-height:180px"></textarea></div>
      <p class="muted small" id="story-count">۰ / ۵۰ کاراکتر</p>
      <button class="btn" id="story-save" disabled style="opacity:.6">پایان داستان</button>
    </div>
  `;
  const ta = document.getElementById('story-answer');
  const btn = document.getElementById('story-save');
  const count = document.getElementById('story-count');
  ta.addEventListener('input', () => {
    const n = ta.value.trim().length;
    count.textContent = `${faNum(n)} / ${faNum(50)} کاراکتر`;
    btn.disabled = n < 50;
    btn.style.opacity = n < 50 ? .6 : 1;
  });
  btn.addEventListener('click', () => {
    if (ta.value.trim().length < 50) return toast('داستانت را کمی طولانی‌تر بنویس', 'error');
    finishGame();
  });
}

/* کارت موقعیت */
function setupSituationCards() {
  const cards = [
    { q: 'دوستت در شبکه اجتماعی پستی گذاشته که به او توهین شده. چه می‌کنی؟', opts: ['حمایتش می‌کنم', 'بی‌تفاوت رد می‌شوم', 'بهش می‌خندم'] },
    { q: 'همکلاسی‌ات می‌خواهد در امتحان تقلب کنی. چه می‌گویی؟', opts: ['با احترام نه می‌گویم', 'قبول می‌کنم', 'دروغ می‌گویم'] },
    { q: 'مادربزرگت حرفی می‌زند که با آن موافق نیستی. چه می‌کنی؟', opts: ['با احترام نظرم را می‌گویم', 'ساکت می‌مانم', 'بحث می‌کنم'] },
    { q: 'دوستت ناراحت است ولی می‌گوید هیچی نیست. چه می‌کنی؟', opts: ['کنارش می‌مانم', 'رهایش می‌کنم', 'سؤال‌های بیشتری می‌پرسم'] },
    { q: 'در گروه دوستانت تصمیمی گرفته می‌شود که دوستش نداری. چه می‌کنی؟', opts: ['نظرم را می‌گویم', 'مخالفت نمی‌کنم', 'گروه را ترک می‌کنم'] }
  ];
  const card = cards[Math.floor(Math.random() * cards.length)];
  appMain().innerHTML = `
    <div class="card">
      <h2>کارت موقعیت</h2>
      <div class="situation-card"><p>${card.q}</p></div>
      <div id="situation-opts" style="margin-top:16px"></div>
    </div>
  `;
  const opts = document.getElementById('situation-opts');
  card.opts.forEach((o, i) => {
    const b = document.createElement('button');
    b.className = 'btn secondary';
    b.style.marginBottom = '8px';
    b.textContent = o;
    b.addEventListener('click', () => {
      if (i === 0) { toast('انتخاب سالم!', 'success'); finishGame(); }
      else toast('یک بار دیگر فکر کن', 'error');
    });
    opts.appendChild(b);
  });
}

/* بازی تمرکز - پیدا کردن متفاوت */
function setupFocusPuzzle() {
  appMain().innerHTML = `
    <div class="card" style="text-align:center">
      <h2>بازی تمرکز</h2>
      <p class="muted small">در هر مرحله، خانه‌ای که متفاوت است را پیدا کن</p>
      <p class="muted small" id="focus-round">مرحله ۱ از ۵</p>
      <p class="muted small" id="focus-time">۰ ثانیه</p>
      <div class="focus-grid" id="focus-grid"></div>
    </div>
  `;
  const grid = document.getElementById('focus-grid');
  const roundEl = document.getElementById('focus-round');
  const timeEl = document.getElementById('focus-time');
  let round = 1, startTime = Date.now();
  const emojis = ['🟣', '🟢', '🟡', '🔵', '🟠'];

  function renderRound() {
    roundEl.textContent = `مرحله ${faNum(round)} از ${faNum(5)}`;
    const size = 2 + round;
    const base = emojis[Math.floor(Math.random() * emojis.length)];
    let diff = emojis[Math.floor(Math.random() * emojis.length)];
    while (diff === base) diff = emojis[Math.floor(Math.random() * emojis.length)];
    const total = size * size;
    const oddIdx = Math.floor(Math.random() * total);
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    grid.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const cell = document.createElement('button');
      cell.className = 'focus-cell';
      cell.textContent = i === oddIdx ? diff : base;
      cell.addEventListener('click', () => {
        if (i === oddIdx) {
          if (round >= 5) { toast('آفرین! تمام شد', 'success'); finishGame(); return; }
          round++;
          renderRound();
        } else {
          toast('اشتباه بود', 'error');
        }
      });
      grid.appendChild(cell);
    }
  }

  const timer = setInterval(() => {
    timeEl.textContent = `${faNum(Math.floor((Date.now() - startTime) / 1000))} ثانیه`;
  }, 500);

  window.addEventListener('hashchange', () => clearInterval(timer), { once: true });
  renderRound();
}

export function registerGames(registerPage) {
  registerPage('game:breathing', setupBreathing);
  registerPage('game:emotion-wheel', setupEmotionWheel);
  registerPage('game:memory', setupMemory);
  registerPage('game:story', setupStory);
  registerPage('game:situation-cards', setupSituationCards);
  registerPage('game:focus-puzzle', setupFocusPuzzle);
}
