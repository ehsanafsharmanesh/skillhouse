import { CONFIG } from './data.js';
import { Auth } from './core.js';
import { setChrome, initTheme } from './ui.js';
import { registerViews } from './views.js';
import { registerGames } from './games.js';

const PAGE_INITS = {};
function registerPage(name, init) { PAGE_INITS[name] = init; }

const routes = [
  { path: '/login', page: 'login', chrome: { header: false, nav: false } },
  { path: '/', page: 'home', chrome: { header: true, nav: true, title: 'خانه مهارت' } },
  { path: '/room/:id', page: 'room', chrome: { header: true, nav: true, back: true } },
  { path: '/mission/:room/:mid', page: 'mission', chrome: { header: true, nav: true, back: true } },
  { path: '/profile', page: 'profile', chrome: { header: true, nav: true, title: 'پروفایل' } },
  { path: '/safe', page: 'safe', chrome: { header: true, nav: true, title: 'فضای امن', back: true } },
  { path: '/report', page: 'report', chrome: { header: true, nav: true, title: 'گزارش هفتگی', back: true } },
  { path: '/admin', page: 'admin', chrome: { header: true, nav: false, title: 'مدیریت', back: true } }
];
const gameRoutes = ['breathing', 'emotion-wheel', 'memory', 'story', 'situation-cards', 'focus-puzzle'];

function matchRoute(pattern, path) {
  const p = pattern.split('/');
  const q = path.split('/');
  if (p.length !== q.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(q[i]);
    else if (p[i] !== q[i]) return null;
  }
  return { params };
}

async function renderPage(name, params) {
  const init = PAGE_INITS[name];
  const mainEl = document.getElementById('app-main');
  if (!init) { mainEl.innerHTML = '<div class="card">صفحه یافت نشد</div>'; return; }
  try {
    await init(params);
    mainEl.classList.remove('fade-in');
    void mainEl.offsetWidth;
    mainEl.classList.add('fade-in');
  } catch (err) {
    mainEl.innerHTML = '<div class="card">خطا در بارگذاری</div>';
    console.error(err);
  }
}

async function renderGame(gameId) {
  const mainEl = document.getElementById('app-main');
  mainEl.innerHTML = '';
  mainEl.classList.add('fade-in');
  const init = PAGE_INITS['game:' + gameId];
  if (init) init();
  else mainEl.innerHTML = '<div class="card">بازی یافت نشد</div>';
}

async function handleRoute() {
  const raw = location.hash.replace('#', '') || '/';

  if (raw.startsWith('/game/')) {
    const gameId = raw.split('/')[2];
    if (gameRoutes.includes(gameId)) {
      setChrome({ header: true, nav: false, back: true, title: 'بازی' });
      await renderGame(gameId);
      return;
    }
  }

  for (const r of routes) {
    const match = matchRoute(r.path, raw);
    if (match) {
      const isAuthFree = r.page === 'login';
      if (!isAuthFree && !Auth.current()) { location.hash = '#/login'; return; }
      if (r.page === 'login' && Auth.current()) { location.hash = '#/'; return; }
      setChrome(r.chrome);
      await renderPage(r.page, match.params);
      return;
    }
  }
  location.hash = '#/';
}

async function boot() {
  initTheme();
  registerViews(registerPage);
  registerGames(registerPage);
  if ('serviceWorker' in navigator) {
    try { await navigator.serviceWorker.register('sw.js'); } catch (e) {}
  }
  window.addEventListener('hashchange', handleRoute);
  const splash = document.getElementById('splash');
  const app = document.getElementById('app');
  setTimeout(async () => {
    splash.classList.add('fade-out');
    app.classList.remove('hidden');
    setTimeout(() => splash.remove(), 500);
    if (!location.hash) location.hash = Auth.current() ? '#/' : '#/login';
    await handleRoute();
  }, 1400);
}

boot();
