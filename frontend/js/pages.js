// ============ 刷题练习 ============
let PRACTICE = { list: [], index: 0, selected: null, answered: false, correct: 0 };

async function renderPractice(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-title">选择题库</div>
      <p class="section-sub">按年级、科目和难度筛选题目，开始一场专注的练习。</p>
      ${filterHTML(true, false)}
      <div class="quiz-actions" style="justify-content:flex-start">
        <button class="btn btn-primary" onclick="startPractice()">${ico('pencil')} 开始刷题</button>
      </div>
    </div>
    <div id="practiceArea"></div>`;
}

async function startPractice() {
  const f = readFilter(true, false);
  const area = document.getElementById('practiceArea');
  area.innerHTML = '<div class="loading">正在抽题...</div>';
  try {
    const list = await API.practice({ subjectId: f.subjectId, grade: f.grade, star: f.star, limit: 10 });
    PRACTICE = { list, index: 0, selected: null, answered: false, correct: 0 };
    renderPracticeQuestion();
  } catch (e) { area.innerHTML = `<div class="card"><div class="empty">${escapeHtml(e.message)}</div></div>`; }
}

function renderPracticeQuestion() {
  const area = document.getElementById('practiceArea');
  const p = PRACTICE;
  if (p.index >= p.list.length) {
    const rate = Math.round(p.correct * 100 / p.list.length);
    area.innerHTML = `<div class="card"><div class="empty">
      <div class="icon">${ico('award')}</div><h2>刷题完成！</h2>
      <p>共 ${p.list.length} 题，答对 ${p.correct} 题，正确率 ${rate}%</p>
      <button class="btn btn-primary" style="margin-top:18px" onclick="renderPractice(document.getElementById('content'))">${ico('refresh')} 再来一组</button>
    </div></div>`;
    return;
  }
  const q = p.list[p.index];
  const opts = (q.options || []).sort((a, b) => a.optionKey.localeCompare(b.optionKey));
  const pct = Math.round(p.index / p.list.length * 100);
  area.innerHTML = `
    <div class="card question-card">
      <div class="quiz-header">
        <div class="quiz-progress">
          <span>第 ${p.index + 1} / ${p.list.length} 题</span>
          <div class="progress-bar"><div class="fill" style="width:${pct}%"></div></div>
          <span>已答对 <b style="color:var(--ok)">${p.correct}</b> 题</span>
        </div>
        <div><span class="tag tag-blue">${subjectName(q.subjectId)}</span> <span class="tag tag-orange">${gradeName(q.grade)}</span> <span class="stars">${starStr(q.star)}</span></div>
      </div>
      <div class="question-title"><span class="qnum">${p.index + 1}</span>${escapeHtml(q.title)}</div>
      <div class="options" id="optionsBox">
        ${opts.map(o => `<div class="option" data-key="${o.optionKey}" onclick="selectPracticeOption('${o.optionKey}')">
          <span class="key">${o.optionKey}</span><span>${escapeHtml(o.optionText)}</span>
        </div>`).join('')}
      </div>
      <div id="answerFeedback"></div>
      <div class="quiz-actions">
        <button class="btn btn-primary" id="submitAnswerBtn" onclick="submitPracticeAnswer()">提交答案 ${ico('arrow-right')}</button>
        <button class="btn btn-primary" id="nextQuestionBtn" style="display:none" onclick="nextPracticeQuestion()">下一题 ${ico('arrow-right')}</button>
      </div>
    </div>`;
}

function selectPracticeOption(key) {
  const p = PRACTICE;
  if (p.answered) return;
  p.selected = key;
  document.querySelectorAll('#optionsBox .option').forEach(o => o.classList.toggle('selected', o.dataset.key === key));
}

async function submitPracticeAnswer() {
  const p = PRACTICE;
  if (!p.selected) { toast('请先选择一个答案'); return; }
  const q = p.list[p.index];
  try {
    const res = await API.answer({ questionId: q.id, userAnswer: p.selected });
    p.answered = true;
    if (res.correct) p.correct++;
    document.querySelectorAll('#optionsBox .option').forEach(o => {
      if (o.dataset.key === res.correctAnswer) o.classList.add('correct');
      else if (o.dataset.key === p.selected && !res.correct) o.classList.add('wrong');
    });
    document.getElementById('answerFeedback').innerHTML = `
      <div class="analysis-box">
        <div class="label ${res.correct ? 'ok' : 'no'}">${res.correct ? ico('check') + ' 回答正确！' : ico('x') + ' 回答错误，正确答案是 ' + res.correctAnswer}</div>
        <div><strong>解析：</strong>${escapeHtml(res.analysis || '暂无解析')}</div>
        ${res.correct ? '' : '<div style="margin-top:6px;color:var(--muted);font-size:12px">该题已自动加入错题本</div>'}
      </div>`;
    document.getElementById('submitAnswerBtn').style.display = 'none';
    document.getElementById('nextQuestionBtn').style.display = 'inline-flex';
  } catch (e) { toast(e.message, 'error'); }
}

function nextPracticeQuestion() {
  PRACTICE.index++;
  PRACTICE.selected = null;
  PRACTICE.answered = false;
  renderPracticeQuestion();
}

// ============ 模拟考试 ============
let EXAM = { recordId: null, questions: [], answers: {}, seconds: 0 };

async function renderExam(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-title">智能组卷</div>
      <p class="section-sub">选择年级、科目和题量，系统自动组卷并开始计时考试（限时 30 分钟）。</p>
      ${filterHTML(true, true)}
      <div class="quiz-actions" style="justify-content:flex-start">
        <button class="btn btn-primary" onclick="startExam()">${ico('clipboard')} 开始考试</button>
      </div>
    </div>
    <div id="examArea"></div>`;
}

async function startExam() {
  const f = readFilter(true, true);
  const area = document.getElementById('examArea');
  area.innerHTML = '<div class="loading">正在组卷...</div>';
  try {
    const data = await API.quickStart({
      subjectId: f.subjectId, grade: f.grade, star: f.star,
      questionCount: f.questionCount, duration: 30
    });
    EXAM = { recordId: data.recordId, questions: data.questions, answers: {}, seconds: (data.duration || 30) * 60 };
    renderExamPaper();
    startTimer();
  } catch (e) { area.innerHTML = `<div class="card"><div class="empty">${escapeHtml(e.message)}</div></div>`; }
}

function startTimer() {
  if (TIMER) clearInterval(TIMER);
  TIMER = setInterval(() => {
    EXAM.seconds--;
    const el = document.getElementById('examTimer');
    if (el) {
      const m = String(Math.floor(EXAM.seconds / 60)).padStart(2, '0');
      const s = String(EXAM.seconds % 60).padStart(2, '0');
      el.innerHTML = `${ico('clock')} 剩余 ${m}:${s}`;
    }
    if (EXAM.seconds <= 0) { clearInterval(TIMER); toast('考试时间到，自动交卷', 'error'); submitExam(); }
  }, 1000);
}

function renderExamPaper() {
  const area = document.getElementById('examArea');
  const n = EXAM.questions.length;
  const sheet = EXAM.questions.map((q, i) =>
    `<button class="sheet-num" data-idx="${i}" onclick="jumpQuestion(${i})">${i + 1}</button>`).join('');
  area.innerHTML = `
    <div class="exam-layout">
      <div class="card">
        <div class="quiz-header">
          <div class="quiz-progress">
            <span>共 ${n} 题 · 已作答 <b id="answeredCount" style="color:var(--primary)">0</b> 题</span>
            <div class="progress-bar"><div class="fill" id="examFill" style="width:0%"></div></div>
          </div>
          <div class="timer" id="examTimer">${ico('clock')} 剩余 30:00</div>
        </div>
        ${EXAM.questions.map((q, i) => {
          const opts = (q.options || []).sort((a, b) => a.optionKey.localeCompare(b.optionKey));
          return `<div class="question-card exam-question" id="exam-q-${i}" style="border-bottom:1px solid var(--line-2);padding-bottom:18px;margin-bottom:18px">
            <div class="question-title"><span class="qnum">${i + 1}</span>${escapeHtml(q.title)}</div>
            <div class="options">
              ${opts.map(o => `<div class="option" data-qid="${q.id}" data-key="${o.optionKey}" onclick="selectExamOption(${q.id},'${o.optionKey}')">
                <span class="key">${o.optionKey}</span><span>${escapeHtml(o.optionText)}</span>
              </div>`).join('')}
            </div>
          </div>`;
        }).join('')}
        <div class="quiz-actions">
          <button class="btn btn-primary" onclick="submitExam()">交卷并查看成绩 ${ico('arrow-right')}</button>
        </div>
      </div>
      <aside class="card answer-sheet">
        <div class="card-title" style="font-size:14px">答题卡</div>
        <p style="font-size:12px;color:var(--muted);margin:-8px 0 16px">点击题号快速跳转</p>
        <div class="sheet-grid">${sheet}</div>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--line)">
          <button class="btn btn-primary" style="width:100%" onclick="submitExam()">${ico('check')} 交卷</button>
        </div>
      </aside>
    </div>`;
}

function selectExamOption(qid, key) {
  EXAM.answers[qid] = key;
  document.querySelectorAll(`.option[data-qid="${qid}"]`).forEach(o => o.classList.toggle('selected', o.dataset.key === key));
  const answered = Object.keys(EXAM.answers).length;
  const cnt = document.getElementById('answeredCount');
  if (cnt) cnt.textContent = answered;
  const fill = document.getElementById('examFill');
  if (fill) fill.style.width = Math.round(answered / EXAM.questions.length * 100) + '%';
  const idx = EXAM.questions.findIndex(q => q.id === qid);
  const num = document.querySelector(`.sheet-num[data-idx="${idx}"]`);
  if (num) num.classList.add('answered');
}
function jumpQuestion(i) {
  const el = document.getElementById('exam-q-' + i);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.querySelectorAll('.sheet-num').forEach(n => n.classList.toggle('current', +n.dataset.idx === i));
}

async function submitExam() {
  if (TIMER) clearInterval(TIMER);
  try {
    const res = await API.submit({ recordId: EXAM.recordId, answers: EXAM.answers });
    toast('交卷成功', 'success');
    navigate('history');
    setTimeout(() => viewExamDetail(EXAM.recordId), 300);
  } catch (e) { toast(e.message, 'error'); }
}

// ============ 成绩记录 ============
async function renderHistory(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-title">历史考试记录</div>
      <div id="historyList"><div class="loading">加载中...</div></div>
    </div>`;
  try {
    const page = await API.history({ pageNum: 1, pageSize: 20 });
    const box = document.getElementById('historyList');
    if (!page.list.length) {
      box.innerHTML = `<div class="empty"><div class="icon">${ico('chart')}</div><p>暂无考试记录，快去模拟考试吧！</p></div>`;
      return;
    }
    box.innerHTML = `
      <div class="table-wrap"><table><thead><tr><th>试卷</th><th>科目</th><th>年级</th><th>得分</th><th>正确/总数</th><th>交卷时间</th><th>操作</th></tr></thead>
      <tbody>${page.list.map(r => {
        const ok = r.score >= 60;
        const ringBg = `conic-gradient(${ok ? 'var(--ok)' : 'var(--bad)'} ${Math.min(100, r.score / (r.totalScore || 100) * 100) * 3.6}deg, var(--line) 0)`;
        return `<tr>
          <td style="font-weight:600">${escapeHtml(r.paperTitle)}</td>
          <td><span class="tag tag-blue">${subjectName(r.subjectId)}</span></td>
          <td>${gradeName(r.grade)}</td>
          <td><div style="display:flex;align-items:center;gap:10px">
            <div class="score-ring" style="background:${ringBg};width:48px;height:48px"><div class="score-ring-inner" style="width:38px;height:38px"><strong style="font-size:14px">${r.score}</strong></div></div>
            <span class="score-num" style="font-weight:700;color:${ok ? 'var(--ok)' : 'var(--bad)'}">${r.score}</span><span style="color:var(--muted)">/ ${r.totalScore}</span>
          </div></td>
          <td>${r.correctCount} / ${r.questionCount}</td>
          <td style="color:var(--ink-2)">${formatTime(r.submitTime)}</td>
          <td><button class="btn btn-sm btn-ghost" onclick="viewExamDetail(${r.id})">${ico('eye')} 查看解析</button></td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
  } catch (e) { document.getElementById('historyList').innerHTML = `<div class="empty">${escapeHtml(e.message)}</div>`; }
}

async function viewExamDetail(recordId) {
  try {
    const r = await API.examRecord(recordId);
    const body = `
      <div style="margin-bottom:18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <span class="tag tag-blue">${subjectName(r.subjectId)}</span> ${gradeName(r.grade)}
        <strong style="font-size:18px;color:${r.score >= 60 ? 'var(--ok)' : 'var(--bad)'}">得分 ${r.score} / ${r.totalScore}</strong>
        <span style="color:var(--muted)">答对 ${r.correctCount} / ${r.questionCount}</span>
      </div>
      ${(r.details || []).map((d, i) => `
        <div style="border-bottom:1px solid var(--line-2);padding:12px 0">
          <div style="font-weight:600;margin-bottom:8px">${i + 1}. ${escapeHtml(d.title)}</div>
          <div style="font-size:13px;color:var(--ink-2);white-space:pre-line">${escapeHtml(d.options)}</div>
          <div style="margin-top:8px;font-size:13px">
            你的答案：<span style="color:${d.isCorrect ? 'var(--ok)' : 'var(--bad)'};font-weight:600">${escapeHtml(d.userAnswer || '未作答')}</span>
            　正确答案：<span style="color:var(--ok);font-weight:600">${escapeHtml(d.correctAnswer)}</span>
            ${d.isCorrect ? '<span class="tag tag-green" style="margin-left:8px">正确</span>' : '<span class="tag tag-red" style="margin-left:8px">错误</span>'}
          </div>
          <div style="margin-top:8px;font-size:12px;color:var(--muted)">解析：${escapeHtml(d.analysis || '暂无')}</div>
        </div>`).join('')}`;
    openModal('考试详情 · ' + escapeHtml(r.paperTitle), body);
  } catch (e) { toast(e.message, 'error'); }
}

// ============ 错题本 ============
async function renderWrong(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-title" style="justify-content:space-between">错题本
        <button class="btn btn-sm btn-danger" onclick="clearWrongBook()">${ico('trash')} 清空已掌握</button>
      </div>
      <p class="section-sub">集中复习答错的题目，逐个击破薄弱知识点。</p>
      <div class="filters" style="margin-bottom:18px">
        <div class="filter-item"><label>科目</label><select id="wrongSubject"><option value="">全部科目</option><option value="1">语文</option><option value="2">数学</option><option value="3">英语</option></select></div>
        <div class="filter-item"><label>状态</label><select id="wrongMastered"><option value="0">未掌握</option><option value="1">已掌握</option><option value="">全部</option></select></div>
        <div class="filter-item"><label>&nbsp;</label><button class="btn btn-primary" onclick="loadWrongBook()">${ico('search')} 查询</button></div>
      </div>
      <div id="wrongList"><div class="loading">加载中...</div></div>
    </div>`;
  loadWrongBook();
}

async function loadWrongBook() {
  const subjectId = document.getElementById('wrongSubject').value;
  const isMastered = document.getElementById('wrongMastered').value;
  const box = document.getElementById('wrongList');
  box.innerHTML = '<div class="loading">加载中...</div>';
  try {
    const page = await API.wrongBook({ subjectId, isMastered, pageNum: 1, pageSize: 20 });
    if (!page.list.length) {
      box.innerHTML = `<div class="empty"><div class="icon">${ico('book-open')}</div><p>暂无错题，继续保持！</p></div>`;
      return;
    }
    box.innerHTML = `
      <div class="table-wrap"><table><thead><tr><th>题目</th><th>科目</th><th>年级</th><th>错误次数</th><th>最近错误</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${page.list.map(w => {
        const q = w.question || {};
        return `<tr>
          <td style="max-width:380px">${escapeHtml(q.title || '')}</td>
          <td><span class="tag tag-blue">${subjectName(q.subjectId)}</span></td>
          <td>${gradeName(q.grade)}</td>
          <td><span class="tag tag-orange">${w.wrongCount} 次</span></td>
          <td style="color:var(--ink-2)">${formatTime(w.lastWrongTime)}</td>
          <td>${w.isMastered ? '<span class="tag tag-green">已掌握</span>' : '<span class="tag tag-red">未掌握</span>'}</td>
          <td>
            <button class="btn btn-sm btn-ghost" onclick="viewWrongDetail(${w.id})">${ico('eye')} 查看</button>
            ${w.isMastered ? '' : `<button class="btn btn-sm btn-success" onclick="masterWrong(${w.id})">${ico('check')} 已掌握</button>`}
          </td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
  } catch (e) { box.innerHTML = `<div class="empty">${escapeHtml(e.message)}</div>`; }
}

function viewWrongDetail(id) {
  openModal('错题详情', '<div class="loading">加载中...</div>', '<button class="btn btn-ghost" onclick="closeModal()">关闭</button>');
  API.wrongBook({ pageNum: 1, pageSize: 1000 }).then(page => {
    const w = page.list.find(x => x.id === id);
    if (!w || !w.question) { document.getElementById('modalBody').innerHTML = '<p>未找到题目</p>'; return; }
    const q = w.question;
    const opts = (q.options || []).sort((a, b) => a.optionKey.localeCompare(b.optionKey));
    document.getElementById('modalBody').innerHTML = `
      <div style="margin-bottom:12px"><span class="tag tag-blue">${subjectName(q.subjectId)}</span> ${gradeName(q.grade)} <span class="stars">${starStr(q.star)}</span></div>
      <div style="font-weight:600;margin-bottom:12px">${escapeHtml(q.title)}</div>
      <div>${opts.map(o => `<div style="padding:6px 0 ${o.optionKey === q.answer ? 'color:var(--ok);font-weight:600' : ''}">${o.optionKey}. ${escapeHtml(o.optionText)} ${o.optionKey === q.answer ? '✓ 正确答案' : ''}</div>`).join('')}</div>
      <div style="margin-top:12px;padding:12px;background:var(--surface-2);border-radius:10px;font-size:13px"><strong>解析：</strong>${escapeHtml(q.analysis || '暂无')}</div>`;
  });
}

async function masterWrong(id) {
  try { await API.markMastered(id); toast('已标记为掌握', 'success'); loadWrongBook(); }
  catch (e) { toast(e.message, 'error'); }
}
async function clearWrongBook() {
  if (!confirm('确定清空所有错题吗？此操作不可恢复。')) return;
  try { await API.clearWrong(); toast('已清空', 'success'); loadWrongBook(); }
  catch (e) { toast(e.message, 'error'); }
}

// ============ 题库管理（管理员） ============
let QPAGE = 1;
async function renderQuestions(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-title" style="justify-content:space-between">题库管理
        <button class="btn btn-sm btn-primary" onclick="openQuestionForm()">${ico('plus')} 新增题目</button>
      </div>
      <p class="section-sub">按条件检索题库，支持新增与删除题目。</p>
      <div class="filters" style="margin-bottom:18px">
        <div class="filter-item"><label>年级</label><select id="qGrade"><option value="">全部</option>${(META?.grades || []).map(g => `<option value="${g.value}">${g.label}</option>`).join('')}</select></div>
        <div class="filter-item"><label>科目</label><select id="qSubject"><option value="">全部</option>${(META?.subjects || []).map(s => `<option value="${s.value}">${s.label}</option>`).join('')}</select></div>
        <div class="filter-item"><label>难度</label><select id="qStar"><option value="">全部</option>${(META?.stars || []).map(s => `<option value="${s.value}">${s.label}</option>`).join('')}</select></div>
        <div class="filter-item"><label>关键词</label><input id="qKeyword" placeholder="题干/知识点"></div>
        <div class="filter-item"><label>&nbsp;</label><button class="btn btn-primary" onclick="QPAGE=1;loadQuestionTable()">${ico('search')} 查询</button></div>
      </div>
      <div id="questionTable"><div class="loading">加载中...</div></div>
    </div>`;
  loadQuestionTable();
}

async function loadQuestionTable() {
  const box = document.getElementById('questionTable');
  box.innerHTML = '<div class="loading">加载中...</div>';
  try {
    const page = await API.questions({
      grade: document.getElementById('qGrade').value,
      subjectId: document.getElementById('qSubject').value,
      star: document.getElementById('qStar').value,
      keyword: document.getElementById('qKeyword').value,
      pageNum: QPAGE, pageSize: 10
    });
    box.innerHTML = `
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>题干</th><th>科目</th><th>年级</th><th>难度</th><th>答案</th><th>操作</th></tr></thead>
      <tbody>${page.list.map(q => `<tr>
        <td style="color:var(--muted);font-variant-numeric:tabular-nums">${q.id}</td>
        <td style="max-width:400px">${escapeHtml(q.title)}</td>
        <td><span class="tag tag-blue">${subjectName(q.subjectId)}</span></td>
        <td>${gradeName(q.grade)}</td>
        <td><span class="stars">${starStr(q.star)}</span></td>
        <td><strong style="color:var(--primary)">${escapeHtml(q.answer)}</strong></td>
        <td>
          <button class="btn btn-sm btn-ghost" onclick="viewQuestion(${q.id})">${ico('eye')} 详情</button>
          <button class="btn btn-sm btn-danger" onclick="delQuestion(${q.id})">${ico('trash')} 删除</button>
        </td>
      </tr>`).join('')}</tbody></table></div>
      <div class="pagination">
        <button ${QPAGE <= 1 ? 'disabled' : ''} onclick="QPAGE--;loadQuestionTable()">${ico('chevron-left')}</button>
        <button class="active">${QPAGE} / ${page.totalPages || 1}</button>
        <button ${QPAGE >= (page.totalPages || 1) ? 'disabled' : ''} onclick="QPAGE++;loadQuestionTable()">${ico('chevron-right')}</button>
        <span class="page-info">共 ${page.total} 题</span>
      </div>`;
  } catch (e) { box.innerHTML = `<div class="empty">${escapeHtml(e.message)}</div>`; }
}

async function viewQuestion(id) {
  try {
    const q = await API.question(id);
    const opts = (q.options || []).sort((a, b) => a.optionKey.localeCompare(b.optionKey));
    const body = `
      <div style="margin-bottom:12px"><span class="tag tag-blue">${subjectName(q.subjectId)}</span> ${gradeName(q.grade)} <span class="stars">${starStr(q.star)}</span> <span class="tag tag-orange">${escapeHtml(q.knowledgePoint || '')}</span></div>
      <div style="font-weight:600;margin-bottom:12px">${escapeHtml(q.title)}</div>
      ${opts.map(o => `<div style="padding:5px 0 ${o.optionKey === q.answer ? 'color:var(--ok);font-weight:600' : ''}">${o.optionKey}. ${escapeHtml(o.optionText)} ${o.optionKey === q.answer ? '✓' : ''}</div>`).join('')}
      <div style="margin-top:12px;padding:12px;background:var(--surface-2);border-radius:10px;font-size:13px"><strong>解析：</strong>${escapeHtml(q.analysis || '暂无')}</div>`;
    openModal('题目详情', body);
  } catch (e) { toast(e.message, 'error'); }
}

async function delQuestion(id) {
  if (!confirm('确定删除这道题吗？')) return;
  try { await API.deleteQuestion(id); toast('删除成功', 'success'); loadQuestionTable(); }
  catch (e) { toast(e.message, 'error'); }
}

function openQuestionForm() {
  const gradeOpts = (META?.grades || []).map(g => `<option value="${g.value}">${g.label}</option>`).join('');
  const subOpts = (META?.subjects || []).map(s => `<option value="${s.value}">${s.label}</option>`).join('');
  const starOpts = (META?.stars || []).map(s => `<option value="${s.value}">${s.label}</option>`).join('');
  const body = `
    <div class="form-row">
      <div class="form-group"><label>科目</label><select id="nqSubject">${subOpts}</select></div>
      <div class="form-group"><label>年级</label><select id="nqGrade">${gradeOpts}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>难度</label><select id="nqStar">${starOpts}</select></div>
      <div class="form-group"><label>正确答案</label><select id="nqAnswer"><option>A</option><option>B</option><option>C</option><option>D</option></select></div>
    </div>
    <div class="form-group"><label>题干</label><textarea id="nqTitle" placeholder="请输入题干"></textarea></div>
    <div class="form-row">
      <div class="form-group"><label>选项 A</label><input id="nqA"></div>
      <div class="form-group"><label>选项 B</label><input id="nqB"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>选项 C</label><input id="nqC"></div>
      <div class="form-group"><label>选项 D</label><input id="nqD"></div>
    </div>
    <div class="form-group"><label>知识点</label><input id="nqPoint" placeholder="选填"></div>
    <div class="form-group"><label>解析</label><textarea id="nqAnalysis" placeholder="答案解析（选填）"></textarea></div>`;
  const foot = `<button class="btn btn-ghost" onclick="closeModal()">取消</button><button class="btn btn-primary" onclick="saveNewQuestion()">保存</button>`;
  openModal('新增题目', body, foot);
}

async function saveNewQuestion() {
  const body = {
    subjectId: parseInt(document.getElementById('nqSubject').value),
    grade: parseInt(document.getElementById('nqGrade').value),
    star: parseInt(document.getElementById('nqStar').value),
    answer: document.getElementById('nqAnswer').value,
    title: document.getElementById('nqTitle').value.trim(),
    optionA: document.getElementById('nqA').value.trim(),
    optionB: document.getElementById('nqB').value.trim(),
    optionC: document.getElementById('nqC').value.trim(),
    optionD: document.getElementById('nqD').value.trim(),
    knowledgePoint: document.getElementById('nqPoint').value.trim(),
    analysis: document.getElementById('nqAnalysis').value.trim()
  };
  if (!body.title || !body.optionA || !body.optionB || !body.optionC || !body.optionD) {
    toast('请填写题干和所有选项'); return;
  }
  try { await API.saveQuestion(body); closeModal(); toast('保存成功', 'success'); loadQuestionTable(); }
  catch (e) { toast(e.message, 'error'); }
}
