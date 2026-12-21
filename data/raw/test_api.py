# -*- coding: utf-8 -*-
"""端到端 API 测试"""
import json, urllib.request, urllib.error

BASE = "http://localhost:8080/api"
token = ""


def call(method, path, body=None, auth=True):
    headers = {"Content-Type": "application/json"}
    if auth and token:
        headers["Authorization"] = "Bearer " + token
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return json.loads(e.read().decode("utf-8"))


def show(label, res):
    code = res.get("code")
    data = res.get("data")
    if isinstance(data, dict):
        preview = json.dumps(data, ensure_ascii=False)[:150]
    elif isinstance(data, list):
        preview = f"列表 {len(data)} 项: " + json.dumps(data[0], ensure_ascii=False)[:100] if data else "空"
    else:
        preview = str(data)
    print(f"[{'OK' if code == 200 else 'FAIL'}] {label}: code={code} {preview}")
    return data


print("=" * 60)
print("1. 学生登录")
res = call("POST", "/auth/login", {"username": "student", "password": "123456"}, auth=False)
d = show("student 登录", res)
token = d.get("token", "") if d else ""

print("\n2. 刷题抽题（3年级 数学 3星）")
res = call("POST", "/questions/practice", {"subjectId": 2, "grade": 3, "star": 3, "limit": 3})
qs = show("抽题", res)
if qs:
    print("   题目1:", qs[0]["title"][:50], "| 选项数:", len(qs[0]["options"]))

print("\n3. 单题判分（随便答A）")
if qs:
    res = call("POST", "/questions/answer", {"questionId": qs[0]["id"], "userAnswer": "A"})
    show("判分", res)

print("\n4. 智能组卷并开考（2年级 语文 5题）")
res = call("POST", "/exam/quick-start", {"subjectId": 1, "grade": 2, "questionCount": 5, "duration": 30})
exam = show("开考", res)
record_id = exam.get("recordId") if exam else None
if exam:
    print("   题目数:", len(exam["questions"]), "| recordId:", record_id)

print("\n5. 交卷判分（全部答B）")
if exam and record_id:
    answers = {q["id"]: "B" for q in exam["questions"]}
    res = call("POST", "/exam/submit", {"recordId": record_id, "answers": answers})
    show("交卷", res)

print("\n6. 历史成绩")
res = call("GET", "/exam/history?pageNum=1&pageSize=5")
show("历史", res)

print("\n7. 成绩统计")
res = call("GET", "/exam/statistics")
show("统计", res)

print("\n8. 错题本")
res = call("GET", "/wrong-book?pageNum=1&pageSize=5")
show("错题本", res)

print("\n9. 题库分页查询")
res = call("GET", "/questions?subjectId=2&grade=6&star=5&pageNum=1&pageSize=3")
show("题库查询", res)

print("\n10. 管理员登录 + 组卷")
token = ""
res = call("POST", "/auth/login", {"username": "admin", "password": "123456"}, auth=False)
d = show("admin 登录", res)
token = d.get("token", "") if d else ""
res = call("POST", "/papers/auto-generate", {"subjectId": 3, "grade": 5, "questionCount": 8, "duration": 20, "title": "英语测试"})
show("admin组卷", res)

print("\n" + "=" * 60)
print("测试完成")
