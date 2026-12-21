# 星题库 · 小学在线刷题考试系统

一个采用**前后端分离架构**的在线刷题考试系统，基于 **SSM（Spring + SpringMVC + MyBatis）+ Spring Boot** 构建后端 API，原生 HTML/CSS/JavaScript 构建前端。覆盖 **1-6 年级 · 语文/数学/英语 · 1-5 星难度**，内置 4500 道精选题目。支持 JWT 登录、按维度刷题、智能组卷、自动判分、成绩统计与错题本。

---

## 一、项目亮点

- **前后端分离**：前端 `frontend/` 独立静态项目，后端 `src/` 纯 RESTful API，通过 CORS 跨域通信，可分别部署到不同服务器/平台
- **真实题库**：4500 道来自开源 K12 题库的小学真题，每题含题干、四选项、答案、解析、知识点
- **三维筛选**：年级（1-6）× 科目（语数英）× 难度（1-5 星）任意组合抽题组卷
- **完整学习闭环**：刷题 → 判分 → 错题归集 → 错题重练 → 成绩统计
- **双主题 UI**：纸韵（护眼暖白）/ 夜读（柔和深色）一键切换，无 AI 模板感的错落版式设计
- **RBAC 角色**：学生端学习功能 + 管理员端题库管理

---

## 二、技术栈

| 层 | 技术 |
|---|---|
| 后端框架 | Spring Boot 3.3.5 + SpringMVC + MyBatis 3（SSM） |
| 数据库 | MySQL 8.0 |
| 安全认证 | JWT 无状态登录 + MD5 加盐密码 |
| 跨域 | Spring CORS（来源可配置） |
| 前端 | 原生 HTML / CSS / JavaScript（Fetch API），零依赖零构建 |
| 构建工具 | Maven 3.9（项目内附带便携版） |

---

## 三、目录结构（前后端分离）

```
exam-system/
├── frontend/                        ← 前端（独立静态项目，可单独部署）
│   ├── index.html                   页面入口（含 SVG 图标库、双主题）
│   ├── css/style.css                设计系统（语义色 token / 双主题）
│   └── js/
│       ├── config.js                ★ 后端地址配置（部署时只改这里）
│       ├── api.js                   API 请求封装
│       ├── app.js                   全局状态、登录、导航、首页
│       └── pages.js                 刷题/考试/成绩/错题本/题库管理
├── src/main/                        ← 后端（纯 API 服务）
│   ├── java/com/example/exam/
│   │   ├── common/                  统一响应、异常、上下文、分页
│   │   ├── config/                  Web 配置（拦截器 + CORS）
│   │   ├── controller/              REST 接口
│   │   ├── dto/ vo/                 入参/出参对象
│   │   ├── entity/                  实体类
│   │   ├── interceptor/             JWT 拦截器
│   │   ├── mapper/                  MyBatis 接口
│   │   ├── service/impl/            业务逻辑与事务
│   │   └── util/                    JWT / MD5 工具
│   └── resources/
│       ├── mapper/*.xml             MyBatis SQL 映射
│       └── application.yml          配置（含 CORS 来源）
├── sql/exam_system.sql              建表 + 4500 道题数据脚本
├── data/raw/                        原始题库与转换脚本
├── .tools/maven/                    便携版 Maven
└── pom.xml
```

---

## 四、环境要求

- **JDK 21**（本项目使用 `D:/Code/java_learn/Java/jdk-21`，部署时改成你的 JDK 路径）
- **MySQL 8.0**
- **Maven 3.9**（可选，项目内已附带 `.tools/maven`）
- 前端：任意静态文件服务器（Python http.server / Nginx / 对象存储 / GitHub Pages 均可）

---

## 五、启动与部署

### 第 1 步：导入数据库（只需一次）

```bash
mysql -uroot -p123456 < sql/exam_system.sql
```

自动创建 `exam_system` 数据库、9 张表，导入 4500 道题和 2 个演示账号。

### 第 2 步：启动后端 API（默认 8080）

```bash
JAVA_HOME="D:/Code/java_learn/Java/jdk-21" ./.tools/maven/bin/mvn spring-boot:run
```

或打包后运行：

```bash
./.tools/maven/bin/mvn -DskipTests package
java -jar target/exam-system-1.0.0.jar
```

后端只提供 API，根路径 `/` 不再是页面。验证：`curl http://localhost:8080/api/meta/options`

### 第 3 步：启动前端（独立服务）

前端是纯静态文件，用任意方式托管。本地快速启动：

```bash
cd frontend
python -m http.server 3000
```

浏览器打开 **http://localhost:3000**。

> 演示账号：学生 `student` / `123456`，管理员 `admin` / `123456`（管理员额外有题库管理）。

### 部署到线上（三种方式）

**方式 A：同域部署（推荐，无跨域问题）**
- 前端文件放 Nginx 的 html 目录，后端跑在 8080
- Nginx 把 `/api` 反向代理到 `http://localhost:8080`
- 前端 `config.js` 里设 `MANUAL_BASE = ''`（同源）

```nginx
location /api/ {
    proxy_pass http://localhost:8080;
}
```

**方式 B：前后端完全分离部署**
- 前端部署到任意静态托管（GitHub Pages / Vercel / 对象存储）
- 后端部署到独立服务器或云主机
- 前端 `config.js` 里设 `MANUAL_BASE = 'https://你的后端域名'`
- 后端 `application.yml` 的 `cors.allowed-origins` 改成前端域名（如 `https://your-name.github.io`）

**方式 C：本地开发**
- 保持默认配置：前端在 3000、后端在 8080，脚本自动处理跨域地址，无需改动

---

## 六、功能说明

### 学生端
- **刷题练习**：按年级/科目/难度筛选，随机抽题，即时判分，错题自动归入错题本
- **模拟考试**：按条件智能组卷，限时答题，交卷自动判分
- **成绩记录**：查看历史考试分数，逐题查看解析
- **错题本**：自动归集错题、统计错误次数、标记已掌握、错题重练

### 管理端
- **题库管理**：分页查询、新增、删除题目
- **成绩统计**：考试次数、平均分、最高分、正确率

### 界面
- 双主题：纸韵 / 夜读，一键切换并记忆
- 答题卡快速跳转、进度条、环形正确率图、响应式布局

---

## 七、数据库表结构

| 表 | 说明 |
|---|---|
| `sys_user` | 用户（学生/管理员） |
| `question` | 题目（含年级、科目、难度星级） |
| `question_option` | 题目选项 |
| `category` | 题目分类 |
| `paper` / `paper_question` | 试卷 / 试卷-题目关联 |
| `exam_record` | 考试记录与成绩 |
| `answer_detail` | 答题明细（快照，供历史回看） |
| `wrong_book` | 错题本 |

---

## 八、RESTful API 一览

```
POST   /api/auth/login               登录
POST   /api/auth/register            注册
GET    /api/meta/options             年级/科目/难度选项

GET    /api/questions                题库分页查询
POST   /api/questions/practice       按维度抽题
POST   /api/questions/answer         单题判分
POST   /api/questions/save           新增/修改题目（admin）
DELETE /api/questions/{id}           删除题目（admin）

POST   /api/exam/quick-start         智能组卷并开考
POST   /api/exam/submit              交卷判分
GET    /api/exam/record/{id}         考试详情与解析
GET    /api/exam/history             历史成绩
GET    /api/exam/statistics          成绩统计

GET    /api/wrong-book               错题本列表
GET    /api/wrong-book/practice      错题重练
PUT    /api/wrong-book/{id}/mastered 标记已掌握
DELETE /api/wrong-book/clear         清空错题
```

所有接口统一返回 `Result { code, message, data }`，除登录注册和元数据外均需 `Authorization: Bearer <token>`。

---

## 九、题库来源与署名

本项目题目数据来自开源项目 **K12 题库工厂**：

- 来源：https://github.com/mtvtopcom/k12-question-bank
- 许可：**CC BY 4.0**（https://creativecommons.org/licenses/by/4.0/deed.zh）
- 原始题库覆盖 1-9 年级语数英，本项目从中按「年级 × 科目 × 难度星级」分层抽取 4500 道，转换为 MySQL 数据。

数据转换脚本位于 `data/raw/gen_sql.py`，原始数据（gzip）位于 `data/raw/`。
