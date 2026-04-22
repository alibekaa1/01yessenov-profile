const el = id => document.getElementById(id);

const prettyNum = num => {
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(0) + 'K';
  return num;
};

const calcLvl = xp => Math.floor(Math.sqrt(xp / 10000));
const getInitials = (f, l, log) => (f || l) ? `${(f||'')[0]||''}${(l||'')[0]||''}`.toUpperCase() : (log||'U')[0].toUpperCase();

const initTabs = () => {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', e => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      const target = e.currentTarget.dataset.section;
      document.querySelectorAll('.section').forEach(s => s.classList.remove('active-section'));
      el(`section-${target}`).classList.add('active-section');
    });
  });
};

const fillOverview = (u, xpList, pList, aList) => {
  const sum = xpList.reduce((acc, x) => acc + x.amount, 0);
  const passCount = pList.filter(p => p.grade >= 1).length;
  const failCount = pList.filter(p => p.grade < 1).length;
  
  let up = 0, down = 0;
  aList.forEach(a => a.type === 'up' ? (up += a.amount) : (down += a.amount));
  const ratio = down > 0 ? (up / down).toFixed(2) : (up > 0 ? 'Max' : '0.0');

  el('total-xp').innerText = prettyNum(sum);
  el('xp-level').innerText = `Уровень ${calcLvl(sum)}`;
  el('pass-count').innerText = passCount;
  el('fail-count').innerText = failCount;
  el('audit-ratio').innerText = ratio;

  el('detail-email').innerText = u.email || '—';
  el('detail-campus').innerText = u.campus || '—';
  el('detail-id').innerText = u.id || '—';

  el('sidebar-name').innerText = (u.firstName ? `${u.firstName} ${u.lastName}` : u.login) || 'Студент';
  el('sidebar-login').innerText = `@${u.login}`;
  el('avatar-initials').innerText = getInitials(u.firstName, u.lastName, u.login);
};

const fillProjects = (pList) => {
  const wrap = el('projects-list');
  const slice = pList.slice(0, 20);
  if (!slice.length) return wrap.innerHTML = '<span style="color:var(--text-muted)">Нет проектов</span>';

  wrap.innerHTML = slice.map(p => {
    const isPass = p.grade >= 1;
    const title = p.object?.name || p.path?.split('/').pop() || 'Неизвестно';
    const d = new Date(p.createdAt).toLocaleDateString();
    return `
      <div class="project-item">
        <span class="proj-name">${title}</span>
        <span class="proj-badge ${isPass ? 'badge-pass' : 'badge-fail'}">${isPass ? 'Сдано' : 'Провал'}</span>
        <span class="proj-date">${d}</span>
      </div>
    `;
  }).join('');
};

const fillSkills = (u) => {
  const wrap = el('skills-grid');
  const skills = u.skills || [];
  if (!skills.length) return wrap.innerHTML = '<span style="color:var(--text-muted)">Нет навыков</span>';

  const maxLvl = Math.max(...skills.map(s => s.level), 1);
  wrap.innerHTML = skills.map(s => {
    const pct = Math.floor((s.level / maxLvl) * 100);
    return `
      <div class="skill-card">
        <div class="sk-name">${s.name}</div>
        <div class="sk-bar-bg"><div class="sk-bar-fill" data-w="${pct}"></div></div>
        <div class="sk-level">Level ${s.level}</div>
      </div>
    `;
  }).join('');

  setTimeout(() => {
    document.querySelectorAll('.sk-bar-fill').forEach(b => b.style.width = b.dataset.w + '%');
  }, 100);
};

window.bootApp = async (token, userId) => {
  initTabs();
  el('loading-overlay').classList.remove('hidden');

  try {
    const state = await window.fetchAppState(userId);
    if (!state.user) throw new Error('Ошибка загрузки данных');

    fillOverview(state.user, state.xp, state.tasks, state.audits);
    fillProjects(state.tasks);
    fillSkills(state.user);
    if (window.renderDashboardCharts) window.renderDashboardCharts(state.xp, state.tasks);

  } catch (err) {
    console.error(err);
    alert('Ошибка: ' + err.message);
    if (window.triggerLogout) window.triggerLogout();
  } finally {
    el('loading-overlay').classList.add('hidden');
  }
};