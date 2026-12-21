// API 请求封装
// API_BASE 决定后端地址：
//   1) 默认同源（前后端部署在同一域名下，用 Nginx 反代 /api）
//   2) 分离部署时，在 config.js 里配置 API_BASE（如 http://localhost:8080）
//   3) 运行时可用 window.API_BASE 覆盖（便于脚本注入）
const API_BASE = (typeof window.API_BASE !== 'undefined' && window.API_BASE)
  ? window.API_BASE.replace(/\/$/, '')
  : '';

const API = {
  token: localStorage.getItem('exam_token') || '',

  setToken(token) {
    this.token = token;
    localStorage.setItem('exam_token', token);
  },
  clearToken() {
    this.token = '';
    localStorage.removeItem('exam_token');
  },

  async request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = 'Bearer ' + this.token;
    const config = { ...options, headers: { ...headers, ...(options.headers || {}) } };
    try {
      const res = await fetch(API_BASE + '/api' + path, config);
      const data = await res.json();
      if (res.status === 401 || data.code === 401) {
        this.clearToken();
        showLogin();
        toast('登录已过期，请重新登录', 'error');
        throw new Error(data.message || '未登录');
      }
      if (data.code !== 200) throw new Error(data.message || '请求失败');
      return data.data;
    } catch (e) {
      if (e.message === '未登录') throw e;
      throw new Error(e.message || '网络错误');
    }
  },

  get(path) { return this.request(path, { method: 'GET' }); },
  post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body || {}) }); },
  put(path, body) { return this.request(path, { method: 'PUT', body: JSON.stringify(body || {}) }); },
  delete(path) { return this.request(path, { method: 'DELETE' }); },

  // 具体接口
  login(username, password) { return this.post('/auth/login', { username, password }); },
  register(username, password, realName) { return this.post('/auth/register', { username, password, realName }); },
  meta() { return this.get('/meta/options'); },
  questions(params) { return this.get('/questions?' + buildQuery(params)); },
  question(id) { return this.get('/questions/' + id); },
  practice(body) { return this.post('/questions/practice', body); },
  answer(body) { return this.post('/questions/answer', body); },
  saveQuestion(body) { return this.post('/questions/save', body); },
  deleteQuestion(id) { return this.delete('/questions/' + id); },
  papers(params) { return this.get('/papers?' + buildQuery(params)); },
  paperQuestions(id) { return this.get('/papers/' + id + '/questions'); },
  autoGenerate(body) { return this.post('/papers/auto-generate', body); },
  quickStart(body) { return this.post('/exam/quick-start', body); },
  submit(body) { return this.post('/exam/submit', body); },
  examRecord(id) { return this.get('/exam/record/' + id); },
  history(params) { return this.get('/exam/history?' + buildQuery(params)); },
  statistics() { return this.get('/exam/statistics'); },
  wrongBook(params) { return this.get('/wrong-book?' + buildQuery(params)); },
  wrongPractice(subjectId) { return this.get('/wrong-book/practice' + (subjectId ? '?subjectId=' + subjectId : '')); },
  markMastered(id) { return this.put('/wrong-book/' + id + '/mastered'); },
  deleteWrong(id) { return this.delete('/wrong-book/' + id); },
  clearWrong() { return this.delete('/wrong-book/clear'); },
};

function buildQuery(params) {
  const q = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') q.append(k, v);
  });
  return q.toString();
}
