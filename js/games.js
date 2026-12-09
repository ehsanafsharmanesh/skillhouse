import { Store, Scoring, Api } from './core.js';
import { toast } from './ui.js';

const appMain = () => document.querySelector('.app-main');

function finishGame() {
  const cm = window.__currentMission;
  if (cm) {
    const r = Scoring.completeMission(cm.skill, cm.mission);
    if (r && !r.repeated) {
      Api.syncProgress();
      if (r.levelUp) toast('🎉 سطح جدید: ' + r.newLevel.title, 'gold');
      else toast(`+${cm.mission.points} امتیاز`, 'success');
    }
    window.__currentMission = null;
  }
  setTimeout(() => history.back(), 900);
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
  let rotation = 0;
  document.getElementById('spin').addEventListener('click', () => {
    rotation += 360 * (5 + Math.random() * 3);
    wheel.style.transition = 'transform 4s cubic-bezier(0.2, 0.9, 0.3, 1)';
    wheel.style.transform = `rotate(${rotation}deg)`;
    setTimeout(() => {
      const final = ((rotation % 360) + 360) % 360;
      const idx = Math.floor(((360 - final + 22.5) % 360) / 45);
      const emotion = emotions[idx] || emotions[0];
      document.getElementById('wheel-result').classList.remove('hidden');
      document.getElementById('wheel-emotion-label').textContent = 'درباره‌ی «' + emotion + '» بنویس:';
    }, 4200);
  });
  document.getElementById('wheel-save').addEventListener('click', () => {
    if (!document.getElementById('wheel-answer').value.trim()) return toast('چیزی بنویس', 'error');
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
      <button class="btn" id="story-save">پایان داستان</button>
    </div>
  `;
  document.getElementById('story-save').addEventListener('click', () => {
    if (!document.getElementById('story-answer').value.trim()) return toast('داستانت را بنویس', 'error');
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

/* تایمر */
function setupTimer() {
  appMain().innerHTML = `
    <div class="card" style="text-align:center">
      <h2>تایمر تمرکز</h2>
      <p class="muted small">۲۵ دقیقه تمرکز، ۵ دقیقه استراحت</p>
      <div class="timer-display" id="timer-display">۲۵:۰۰</div>
      <div class="timer-buttons">
        <button class="btn" id="timer-start">شروع</button>
        <button class="btn secondary" id="timer-reset">ریست</button>
      </div>
      <p class="muted small" style="margin-top:14px" id="timer-phase">آماده</p>
    </div>
  `;
  let seconds = 25 * 60, running = false, timer = null;
  const display = document.getElementById('timer-display');
  const phase = document.getElementById('timer-phase');
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '۰')}:${String(s % 60).padStart(2, '۰')}`;
  function update() { display.textContent = fmt(seconds); }
  function tick() {
    if (!running) return;
    seconds--;
    update();
    if (seconds <= 0) {
      running = false; clearInterval(timer);
      phase.textContent = 'آفرین! زمان استراحت';
      setTimeout(finishGame, 500);
    }
  }
  document.getElementById('timer-start').addEventListener('click', () => {
    running = !running;
    if (running) { timer = setInterval(tick, 1000); phase.textContent = 'در حال تمرکز'; }
    else { clearInterval(timer); phase.textContent = 'متوقف شده'; }
  });
  document.getElementById('timer-reset').addEventListener('click', () => {
    running = false; clearInterval(timer);
    seconds = 25 * 60; update(); phase.textContent = 'آماده';
  });
  update();
}

export function registerGames(registerPage) {
  registerPage('game:breathing', setupBreathing);
  registerPage('game:emotion-wheel', setupEmotionWheel);
  registerPage('game:memory', setupMemory);
  registerPage('game:story', setupStory);
  registerPage('game:situation-cards', setupSituationCards);
  registerPage('game:timer', setupTimer);
}