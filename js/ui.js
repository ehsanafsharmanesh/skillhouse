import { CONFIG } from './data.js';

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export function faNum(n) {
  return String(n).replace(/\d/g, d => FA_DIGITS[+d]);
}

export function toast(msg, kind = 'info') {
  const layer = document.getElementById('toast-layer');
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.textContent = msg;
  layer.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2400);
}

export function modal(html, opts = {}) {
  const layer = document.getElementById('modal-layer');
  layer.innerHTML = `<div class="modal">${html}<button class="modal-close icon-btn">✕</button></div>`;
  layer.classList.remove('hidden');
  layer.querySelector('.modal-close').addEventListener('click', closeModal);
  if (opts.onMount) opts.onMount(layer.querySelector('.modal'));
}

export function closeModal() {
  const layer = document.getElementById('modal-layer');
  layer.classList.add('hidden');
  layer.innerHTML = '';
}

export function setChrome({ header = true, nav = true, back = false, title = '' } = {}) {
  const headerEl = document.getElementById('app-header');
  const navEl = document.getElementById('app-nav');
  headerEl.style.display = header ? 'flex' : 'none';
  navEl.style.display = nav ? 'flex' : 'none';
  if (header) {
    headerEl.innerHTML = `
      ${back ? '<button class="btn-back" id="btn-back" aria-label="بازگشت"><span class="back-text">بازگشت</span><span class="back-arrow">→</span></button>' : '<span></span>'}
      <span class="header-title">${title || CONFIG.appName}</span>
      <span class="header-spacer"></span>
    `;
    if (back) document.getElementById('btn-back').addEventListener('click', () => history.back());
  }
  if (nav) {
    navEl.innerHTML = `
      <a class="nav-item" data-route="/" href="#/">🏠<span>خانه</span></a>
      <a class="nav-item" data-route="/profile" href="#/profile">👤<span>پروفایل</span></a>
      <a class="nav-item" data-route="/safe" href="#/safe">🔒<span>خصوصی</span></a>
    `;
    const current = location.hash.replace('#', '') || '/';
    navEl.querySelectorAll('.nav-item').forEach(a => {
      if (a.dataset.route === current) a.classList.add('active');
    });
  }
}

export function initTheme() {
  const saved = localStorage.getItem('km_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  return saved;
}

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('km_theme', next);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', next === 'dark' ? '#0f0a1f' : '#faf7ff');
  return next;
}

export function downloadCSV(rows, filename) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
