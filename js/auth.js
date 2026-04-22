const AUTH_ENDPOINT = 'https://01yessenov.yu.edu.kz/api/auth/signin';
const STORE_KEY = 'oy_session_token';

const parseToken = (t) => {
  try {
    const payload = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(atob(payload).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')));
  } catch { return null; }
};

const getUserId = (t) => {
  const p = parseToken(t);
  return p ? (p['https://hasura.io/jwt/claims']?.['x-hasura-user-id'] || p.sub) : null;
};

const isTokenActive = (t) => {
  const p = parseToken(t);
  return p && p.exp ? (Date.now() < p.exp * 1000) : false;
};

const doLogin = async (login, pass) => {
  const req = await fetch(AUTH_ENDPOINT, {
    method: 'POST',
    headers: { 'Authorization': `Basic ${btoa(login + ':' + pass)}` }
  });
  if (!req.ok) throw new Error('Неверные учетные данные');
  const res = await req.json();
  const token = typeof res === 'string' ? res : (res.token || res.jwt);
  if (!token) throw new Error('Токен не получен');
  return token;
};

const switchScreen = (id) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
};

window.triggerLogout = () => {
  localStorage.removeItem(STORE_KEY);
  switchScreen('login-page');
  document.getElementById('login-form').reset();
  document.getElementById('login-error').classList.add('hidden');
};

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const errBox = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');
  const btnText = document.getElementById('btn-text');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value;
    if (!u || !p) return;

    errBox.classList.add('hidden');
    btn.disabled = true;
    btnText.textContent = 'Вход...';

    try {
      const t = await doLogin(u, p);
      localStorage.setItem(STORE_KEY, t);
      switchScreen('profile-page');
      await window.bootApp(t, getUserId(t));
    } catch (err) {
      errBox.innerHTML = `<span>⚠</span> ${err.message}`;
      errBox.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btnText.textContent = 'Войти';
    }
  });

  document.getElementById('logout-btn').addEventListener('click', window.triggerLogout);

  const savedToken = localStorage.getItem(STORE_KEY);
  if (savedToken && isTokenActive(savedToken)) {
    switchScreen('profile-page');
    window.bootApp(savedToken, getUserId(savedToken)).catch(window.triggerLogout);
  }
});