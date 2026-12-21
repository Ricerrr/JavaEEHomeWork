# -*- coding: utf-8 -*-
"""把 K12 题库 JSON.gz 转换成 exam_system 的 MySQL 建表与数据脚本。
数据来源：K12 题库工厂（github.com/mtvtopcom/k12-question-bank），CC BY 4.0
"""
import gzip, json, random, re, os
from collections import defaultdict

random.seed(20261221)
BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, '..', '..', 'sql', 'exam_system.sql')

# 学科 ID 需与后端 QuestionServiceImpl.subjectName / 前端 META 保持一致：1语文 2数学 3英语
SUBJECT = {'chinese': ('语文', 1), 'math': ('数学', 2), 'english': ('英语', 3)}
GRADE_MAP = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6}


def diff_to_star(q):
    d = q.get('难度', '')
    if d == '容易':
        return 1
    if d == '中等':
        return 2
    if d == '较难':
        return 3
    if d == '难':
        return 5 if q.get('认知层级') == '评价' else 4
    return 3


def clean(s):
    if s is None:
        return ''
    s = str(s).replace('\\', '\\\\').replace("'", "\\'").replace('\r', '').replace('\n', ' ')
    return s.strip()


def opt_text(s):
    """去掉选项开头的 'A ' 前缀"""
    if not s:
        return ''
    return re.sub(r'^[A-DＡ-Ｄ][\.、\s]+', '', str(s)).strip()


def esc(s):
    return "'" + clean(s) + "'"


# 读取并按 (年级, 学科, 星级) 分组，每组分层抽样
pool = defaultdict(list)
for key, (subj_name, subj_id) in SUBJECT.items():
    with gzip.open(os.path.join(BASE, key + '.json.gz'), 'rt', encoding='utf-8') as f:
        data = json.load(f)
    for q in data:
        grade_cn = q.get('年级', '')
        g = next((GRADE_MAP[c] for c in grade_cn if c in GRADE_MAP), None)
        if not g:
            continue
        star = diff_to_star(q)
        ans = q.get('答案', '')
        if ans not in ('A', 'B', 'C', 'D'):
            continue
        options = [opt_text(q.get('选项' + k, '')) for k in 'ABCD']
        if not all(options):
            continue
        pool[(g, subj_id, star)].append({
            'subject': subj_name, 'subject_id': subj_id, 'grade': g,
            'grade_text': grade_cn, 'star': star, 'q_type': 1, 'point': q.get('知识点', ''),
            'title': q.get('题干', ''), 'options': options, 'answer': ans,
            'analysis': q.get('解析', ''),
        })

PER_GROUP = 50
selected = []
for k in sorted(pool):
    items = pool[k]
    random.shuffle(items)
    selected.extend(items[:PER_GROUP])

# 按年级、学科、星级排序，便于阅读和保证 ID 规律
selected.sort(key=lambda x: (x['grade'], x['subject_id'], x['star']))

lines = []
lines.append('-- ============================================================')
lines.append('-- 在线刷题考试系统 建库建表 + 初始化数据')
lines.append('-- 题库来源：K12 题库工厂 github.com/mtvtopcom/k12-question-bank')
lines.append('-- 许可协议：CC BY 4.0  https://creativecommons.org/licenses/by/4.0/')
lines.append('-- 生成脚本：data/raw/gen_sql.py')
lines.append('-- ============================================================')
lines.append('')
lines.append('DROP DATABASE IF EXISTS exam_system;')
lines.append('CREATE DATABASE exam_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;')
lines.append('USE exam_system;')
lines.append('')
lines.append('SET NAMES utf8mb4;')
lines.append('SET FOREIGN_KEY_CHECKS = 0;')
lines.append('')

tables = """
DROP TABLE IF EXISTS wrong_book;
DROP TABLE IF EXISTS answer_detail;
DROP TABLE IF EXISTS exam_record;
DROP TABLE IF EXISTS paper_question;
DROP TABLE IF EXISTS paper;
DROP TABLE IF EXISTS question_option;
DROP TABLE IF EXISTS question;
DROP TABLE IF EXISTS category;
DROP TABLE IF EXISTS sys_user;

CREATE TABLE sys_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '登录账号',
  password VARCHAR(100) NOT NULL COMMENT 'MD5(password+salt)',
  salt VARCHAR(32) NOT NULL,
  real_name VARCHAR(50) DEFAULT '' COMMENT '姓名/昵称',
  role VARCHAR(16) NOT NULL DEFAULT 'student' COMMENT 'student学生 / admin管理员',
  phone VARCHAR(20) DEFAULT '',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1启用 0禁用',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE category (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  subject_id TINYINT NOT NULL COMMENT '1语文 2数学 3英语',
  parent_id BIGINT DEFAULT 0,
  sort INT DEFAULT 0,
  KEY idx_subject (subject_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题目知识点分类';

CREATE TABLE question (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  subject_id TINYINT NOT NULL COMMENT '1语文 2数学 3英语',
  grade TINYINT NOT NULL COMMENT '年级1-6',
  star TINYINT NOT NULL COMMENT '难度星级1-5',
  q_type TINYINT NOT NULL DEFAULT 1 COMMENT '1单选 2多选 3判断',
  title TEXT NOT NULL COMMENT '题干',
  answer VARCHAR(20) NOT NULL COMMENT '答案 如 A / AB / T',
  analysis TEXT COMMENT '解析',
  knowledge_point VARCHAR(100) DEFAULT '' COMMENT '知识点',
  source VARCHAR(100) DEFAULT '',
  status TINYINT NOT NULL DEFAULT 1,
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_filter (subject_id, grade, star),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题目表';

CREATE TABLE question_option (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  question_id BIGINT NOT NULL,
  option_key VARCHAR(4) NOT NULL COMMENT 'A/B/C/D',
  option_text TEXT NOT NULL,
  KEY idx_qid (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题目选项表';

CREATE TABLE paper (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  subject_id TINYINT NOT NULL,
  grade TINYINT NOT NULL,
  total_score INT NOT NULL DEFAULT 100,
  question_count INT NOT NULL DEFAULT 0,
  duration INT NOT NULL DEFAULT 60 COMMENT '考试时长分钟',
  create_by BIGINT,
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷表';

CREATE TABLE paper_question (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  paper_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  score INT NOT NULL DEFAULT 10,
  sort INT DEFAULT 0,
  KEY idx_paper (paper_id),
  KEY idx_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷题目关联表';

CREATE TABLE exam_record (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  paper_id BIGINT NOT NULL,
  paper_title VARCHAR(100) DEFAULT '',
  subject_id TINYINT,
  grade TINYINT,
  total_score INT NOT NULL DEFAULT 100,
  score INT NOT NULL DEFAULT 0 COMMENT '得分',
  correct_count INT NOT NULL DEFAULT 0,
  wrong_count INT NOT NULL DEFAULT 0,
  question_count INT NOT NULL DEFAULT 0,
  start_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submit_time DATETIME,
  status TINYINT NOT NULL DEFAULT 0 COMMENT '0进行中 1已交卷',
  KEY idx_user (user_id),
  KEY idx_user_time (user_id, submit_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='考试记录表';

CREATE TABLE answer_detail (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  record_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  user_answer VARCHAR(20) DEFAULT '',
  correct_answer VARCHAR(20) DEFAULT '',
  is_correct TINYINT NOT NULL DEFAULT 0,
  score INT NOT NULL DEFAULT 0,
  title TEXT,
  options TEXT,
  analysis TEXT,
  KEY idx_record (record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='答题明细表';

CREATE TABLE wrong_book (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  wrong_count INT NOT NULL DEFAULT 1,
  last_wrong_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_mastered TINYINT NOT NULL DEFAULT 0 COMMENT '0未掌握 1已掌握',
  UNIQUE KEY uk_user_q (user_id, question_id),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='错题本';

CREATE TABLE category_seed (id INT);
DROP TABLE category_seed;
"""
lines.append(tables.strip())
lines.append('')

# 初始化分类：三科各放几个知识点分类占位（知识点用 question.knowledge_point 文本存储）
lines.append('-- 初始化分类')
for sid, name in [(1, '语文'), (2, '数学'), (3, '英语')]:
    lines.append("INSERT INTO category (name, subject_id, parent_id, sort) VALUES ('%s基础', %d, 0, 1);" % (name, sid))
lines.append('')

# 初始化用户：admin / 123456，student / 123456（salt=exam, md5(password+salt) 见 Java MD5Util）
lines.append('-- 初始化账号（密码 123456，salt=exam，md5("123456"+salt)）')
lines.append("INSERT INTO sys_user (username,password,salt,real_name,role,status) VALUES ('admin','60dae9d237234eb6eb86a29e69ffb6e2','exam','管理员','admin',1);")
lines.append("INSERT INTO sys_user (username,password,salt,real_name,role,status) VALUES ('student','60dae9d237234eb6eb86a29e69ffb6e2','exam','小明同学','student',1);")
lines.append('')

# 题目 INSERT（分批，每 200 题一个 INSERT 语句，控制单行长度）
lines.append('-- 题目数据（共 %d 道）' % len(selected))
BATCH = 200
for i in range(0, len(selected), BATCH):
    chunk = selected[i:i + BATCH]
    values = []
    for q in chunk:
        values.append("(%d,%d,%d,%d,%s,%s,%s,%s,%s,1)" % (
            q['subject_id'], q['grade'], q['star'], q['q_type'],
            esc(q['title']), esc(q['answer']), esc(q['analysis']),
            esc(q['point']), esc('K12题库工厂')))
    lines.append('INSERT INTO question (subject_id,grade,star,q_type,title,answer,analysis,knowledge_point,source,status) VALUES\n' +
                 ',\n'.join(values) + ';')
lines.append('')

# 选项 INSERT：题干 ID 从 1 开始自增，按顺序对应
lines.append('-- 题目选项数据')
for i in range(0, len(selected), BATCH):
    chunk = selected[i:i + BATCH]
    values = []
    for idx, q in enumerate(chunk):
        qid = i + idx + 1
        for k, key in enumerate('ABCD'):
            values.append("(%d,%s,%s)" % (qid, esc(key), esc(q['options'][k])))
    lines.append('INSERT INTO question_option (question_id,option_key,option_text) VALUES\n' +
                 ',\n'.join(values) + ';')
lines.append('')
lines.append('SET FOREIGN_KEY_CHECKS = 1;')
lines.append('')
lines.append('-- 题库来源署名：K12 题库工厂（github.com/mtvtopcom/k12-question-bank），CC BY 4.0')

with open(OUT, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))

from collections import Counter
print('生成完成:', OUT)
print('题目总数:', len(selected))
print('学科分布:', dict(Counter(q['subject'] for q in selected)))
print('星级分布:', dict(sorted(Counter(q['star'] for q in selected).items())))
print('年级分布:', dict(sorted(Counter(q['grade'] for q in selected).items())))
print('文件大小: %.2f MB' % (os.path.getsize(OUT) / 1024 / 1024))
