// ============ 全局状态 ============
let CURRENT_USER = JSON.parse(localStorage.getItem('exam_user') || 'null');
let META = null;
let TIMER = null;

// ============ 工具函数 ============
function ico(name, cls = '') { return `<svg class="ico ${cls}"><use href="#i-${name}"/></svg>`; }
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'paper';
  const next = cur === 'paper' ? 'night' : 'paper';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('exam_theme', next);
  syncThemeIcons();
  toast(next === 'night' ? '已切换到夜读主题' : '已切换到纸韵主题', 'success');
}
function syncThemeIcons() {
  const t = document.documentElement.getAttribute('data-theme') || 'paper';
  const want = t === 'paper' ? '#i-moon' : '#i-sun';
  document.querySelectorAll('.theme-toggle use, .theme-float use').forEach(u => u.setAttribute('href', want));
}
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.innerHTML = `${type === 'success' ? ico('check') : type === 'error' ? ico('x') : ''}<span></span>`;
  el.querySelector('span').textContent = msg;
  el.className = 'toast show ' + type;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.className = 'toast', 2500);
}
function escapeHtml(s) {
  if (s == null) return '';
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function subjectName(id) { return ({ 1: '语文', 2: '数学', 3: '英语' })[id] || ''; }
function gradeName(g) { return (['', '一', '二', '三', '四', '五', '六'])[g] + '年级'; }
function starStr(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }
function formatTime(t) { return t ? t.replace('T', ' ').slice(0, 16) : '-'; }
function greet() { const h = new Date().getHours(); return h < 6 ? '夜深了' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好'; }

function openModal(title, body, foot) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = body;
  document.getElementById('modalFoot').innerHTML = foot || '<button class="btn btn-ghost" onclick="closeModal()">关闭</button>';
  document.getElementById('modal').style.display = 'flex';
}
function closeModal() { document.getElementById('modal').style.display = 'none'; }
function toggleSidebar() { document.querySelector('.sidebar').classList.toggle('open'); }

// ============ 登录/注册 ============
function switchAuth(type) {
  document.querySelectorAll('.auth-tabs .tab').forEach((t, i) => t.classList.toggle('active', (type === 'login' && i === 0) || (type === 'register' && i === 1)));
  document.getElementById('loginForm').style.display = type === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = type === 'register' ? 'block' : 'none';
}

async function doLogin(e) {
  e.preventDefault();
  const err = document.getElementById('loginError');
  err.textContent = '';
  try {
    const data = await API.login(
      document.getElementById('loginUsername').value.trim(),
      document.getElementById('loginPassword').value
    );
    afterLogin(data);
  } catch (ex) { err.textContent = ex.message; }
}

async function doRegister(e) {
  e.preventDefault();
  const err = document.getElementById('regError');
  err.textContent = '';
  try {
    const data = await API.register(
      document.getElementById('regUsername').value.trim(),
      document.getElementById('regPassword').value,
      document.getElementById('regRealName').value.trim()
    );
    afterLogin(data);
  } catch (ex) { err.textContent = ex.message; }
}

function afterLogin(data) {
  API.setToken(data.token);
  CURRENT_USER = data;
  localStorage.setItem('exam_user', JSON.stringify(data));
  showApp();
  toast('欢迎，' + (data.realName || data.username), 'success');
}

function logout() {
  API.clearToken();
  CURRENT_USER = null;
  localStorage.removeItem('exam_user');
  if (TIMER) clearInterval(TIMER);
  showLogin();
}

function showLogin() {
  document.getElementById('app').style.display = 'none';
  document.getElementById('loginPage').style.display = 'flex';
}
function showApp() {
  document.getElementById('app').style.display = 'flex';
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('userName').textContent = CURRENT_USER.realName || CURRENT_USER.username;
  document.getElementById('userRole').textContent = CURRENT_USER.role === 'admin' ? '管理员' : '学生';
  document.getElementById('userAvatar').textContent = (CURRENT_USER.realName || CURRENT_USER.username).charAt(0);
  document.getElementById('topbarUser').innerHTML = `${CURRENT_USER.role === 'admin' ? '管理员' : '学生'} · ${escapeHtml(CURRENT_USER.username)}`;
  renderNav();
  navigate(CURRENT_USER.role === 'admin' ? 'questions' : 'home');
}

// ============ 导航 ============
function navItems() {
  const student = [
    { key: 'home', icon: 'home', label: '首页' },
    { key: 'practice', icon: 'pencil', label: '刷题练习' },
    { key: 'exam', icon: 'clipboard', label: '模拟考试' },
    { key: 'history', icon: 'chart', label: '成绩记录' },
    { key: 'wrong', icon: 'book', label: '错题本' },
  ];
  const admin = [
    { key: 'home', icon: 'home', label: '首页' },
    { key: 'questions', icon: 'grid', label: '题库管理' },
    { key: 'wrong', icon: 'book', label: '错题本' },
  ];
  return CURRENT_USER.role === 'admin' ? admin : student;
}

function renderNav() {
  const nav = document.getElementById('navMenu');
  const isAdmin = CURRENT_USER.role === 'admin';
  const items = navItems();
  const main = items.filter(i => i.key !== 'wrong');
  const lib = items.filter(i => i.key === 'wrong');
  const renderItem = item =>
    `<div class="nav-item" data-key="${item.key}" onclick="navigate('${item.key}')">
       ${ico(item.icon)}<span>${item.label}</span>
     </div>`;
  nav.innerHTML =
    `<div class="nav-group-label">${isAdmin ? '工作台' : '学习空间'}</div>` +
    main.map(renderItem).join('') +
    (lib.length ? `<div class="nav-group-label">复习巩固</div>` + lib.map(renderItem).join('') : '');
}

function navigate(key) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.key === key));
  document.querySelector('.sidebar').classList.remove('open');
  const titles = { home: '首页', practice: '刷题练习', exam: '模拟考试', history: '成绩记录', wrong: '错题本', questions: '题库管理' };
  document.getElementById('pageTitle').textContent = titles[key] || '首页';
  document.querySelector('.breadcrumb span').textContent = CURRENT_USER.role === 'admin' ? '工作台' : '学习空间';
  const content = document.getElementById('content');
  content.innerHTML = '<div class="loading">加载中...</div>';
  ({
    home: renderHome, practice: renderPractice, exam: renderExam,
    history: renderHistory, wrong: renderWrong, questions: renderQuestions
  })[key](content);
}

// ============ 首页 ============
async function renderHome(el) {
  el.innerHTML = '<div class="loading">加载中...</div>';
  let stats = null;
  try { stats = await API.statistics(); } catch (e) {}
  const s = stats || { totalExams: 0, avgScore: 0, bestScore: 0, accuracy: 0 };
  const isAdmin = CURRENT_USER.role === 'admin';
  const name = escapeHtml(CURRENT_USER.realName || CURRENT_USER.username);
  const acc = Math.max(0, Math.min(100, s.accuracy || 0));
  const ringBg = `conic-gradient(var(--primary) ${acc * 3.6}deg, var(--line) 0)`;
  const entry = (no, ic, title, desc, key) =>
    `<div class="entry-row" onclick="navigate('${key}')">
       <span class="entry-no">${no}</span>${ico(ic)}
       <span class="entry-text"><strong>${title}</strong><small>${desc}</small></span>
       <span class="entry-go">${ico('arrow-right')}</span>
     </div>`;
  const metric = (label, val, unit = '') =>
    `<div class="metric"><div class="label">${label}</div><div class="value">${val}${unit ? `<em>${unit}</em>` : ''}</div></div>`;

  el.innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">${isAdmin ? '工作台' : '学习空间'}</div>
        <h1 class="serif">${greet()}，${name}</h1>
        <p>${isAdmin ? '题库运行概览与日常管理入口。' : '选好条件就开工，今天也向前一点点。'}</p>
      </div>
      ${isAdmin ? `<button class="primary-action" onclick="navigate('questions')">${ico('grid')} 管理题库</button>`
                : `<button class="primary-action" onclick="navigate('practice')">${ico('pencil')} 开始练习</button>`}
    </div>

    <div class="dash-grid">
      <div class="panel">
        <div class="panel-head"><h2 class="serif">${isAdmin ? '题库维护' : '开始一次练习'}</h2><span>选择条件，即刻出发</span></div>
        ${filterHTML(true, false)}
        <div class="quiz-actions" style="justify-content:flex-start">
          <button class="btn btn-primary" onclick="quickStartPractice()">${ico('pencil')} 按条件刷题</button>
          ${isAdmin ? `<button class="btn btn-ghost" onclick="navigate('questions')">查看全部题目</button>`
                    : `<button class="btn btn-ghost" onclick="navigate('exam')">去模拟考试</button>`}
        </div>
      </div>
      <div class="panel progress-panel">
        <div class="panel-head"><h2 class="serif">${isAdmin ? '平台数据' : '学习进度'}</h2></div>
        <div class="ring-row">
          <div class="score-ring" style="background:${ringBg}"><div class="score-ring-inner"><strong>${acc}${isAdmin ? '' : '%'}</strong><span>${isAdmin ? '参与度' : '正确率'}</span></div></div>
          <div class="ring-note"><strong>${isAdmin ? '累计交卷' : '答题正确率'}</strong><span>${isAdmin ? '全部学生记录' : '坚持练习会稳步提升'}</span></div>
        </div>
        <div class="mini-list">
          <div class="row"><span>${isAdmin ? '题库总量' : '考试次数'}</span><strong>${isAdmin ? '4500' : s.totalExams}</strong></div>
          <div class="row"><span>${isAdmin ? '覆盖学科 / 年级' : '最高分数'}</span><strong>${isAdmin ? '3 / 6' : s.bestScore}</strong></div>
          <div class="row"><span>${isAdmin ? '累计场次' : '平均分数'}</span><strong>${s.totalExams} ${isAdmin ? '场' : ''}${isAdmin ? '' : ' / ' + (s.avgScore || 0)}</strong></div>
        </div>
      </div>
    </div>

    <div class="metrics">
      ${isAdmin
        ? metric('题库总量', '4500', '题') + metric('覆盖学科', '3', '科') + metric('覆盖年级', '6', '个') + metric('累计考试', s.totalExams, '场')
        : metric('考试次数', s.totalExams, '次') + metric('平均分数', s.avgScore, '分') + metric('最高分数', s.bestScore, '分') + metric('答题正确率', acc, '%')}
    </div>

    <div class="entry-list">
      <div class="entry-list-head"><h2 class="serif">${isAdmin ? '管理功能' : '快捷入口'}</h2></div>
      ${isAdmin ? `
        ${entry('01', 'grid', '题库管理', '查看、新增、删除题目，维护题库', 'questions')}
        ${entry('02', 'book', '错题本', '查看错题归集情况', 'wrong')}
        ${entry('03', 'home', '数据概览', '查看平台整体运行情况', 'home')}
      ` : `
        ${entry('01', 'pencil', '刷题练习', '按年级、科目、难度筛选题目练习', 'practice')}
        ${entry('02', 'clipboard', '模拟考试', '智能组卷，限时答题，自动判分', 'exam')}
        ${entry('03', 'chart', '成绩记录', '查看历史分数与逐题解析', 'history')}
        ${entry('04', 'book', '错题本', '集中复习错题，逐个击破薄弱点', 'wrong')}
      `}
    </div>`;
}

// 首页快捷刷题：切到刷题页并带上当前筛选条件
function quickStartPractice() {
  navigate('practice');
  setTimeout(startPractice, 30);
}

// ============ 筛选器 HTML ============
function filterHTML(includeStar = true, includeCount = false) {
  const gradeOpts = (META?.grades || []).map(g => `<option value="${g.value}">${g.label}</option>`).join('');
  const subOpts = (META?.subjects || []).map(s => `<option value="${s.value}">${s.label}</option>`).join('');
  const starOpts = (META?.stars || []).map(s => `<option value="${s.value}">${s.label}</option>`).join('');
  return `
    <div class="filters">
      <div class="filter-item"><label>年级</label><select id="fGrade">${gradeOpts}</select></div>
      <div class="filter-item"><label>科目</label><select id="fSubject">${subOpts}</select></div>
      ${includeStar ? `<div class="filter-item"><label>难度</label><select id="fStar"><option value="">全部难度</option>${starOpts}</select></div>` : ''}
      ${includeCount ? `<div class="filter-item"><label>题量</label><select id="fCount"><option value="5">5 题</option><option value="10" selected>10 题</option><option value="15">15 题</option><option value="20">20 题</option></select></div>` : ''}
    </div>`;
}
function readFilter(includeStar = true, includeCount = false) {
  const params = {
    grade: parseInt(document.getElementById('fGrade').value),
    subjectId: parseInt(document.getElementById('fSubject').value),
  };
  if (includeStar) { const v = document.getElementById('fStar').value; if (v) params.star = parseInt(v); }
  if (includeCount) params.questionCount = parseInt(document.getElementById('fCount').value);
  return params;
}

// ============ 初始化 ============
async function init() {
  syncThemeIcons();
  try { META = await API.meta(); } catch (e) { console.warn('meta load fail', e); }
  if (CURRENT_USER && API.token) showApp();
  else showLogin();
}
init();
