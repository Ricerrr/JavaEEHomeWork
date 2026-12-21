package com.example.exam.controller;

import com.example.exam.common.BusinessException;
import com.example.exam.common.PageResult;
import com.example.exam.common.Result;
import com.example.exam.common.UserContext;
import com.example.exam.dto.AnswerDTO;
import com.example.exam.dto.PracticeDTO;
import com.example.exam.entity.Question;
import com.example.exam.service.QuestionService;
import com.example.exam.vo.AnswerVO;
import com.example.exam.vo.PracticeVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    /** 题库分页查询 */
    @GetMapping
    public Result<PageResult<Question>> list(
            @RequestParam(required = false) Integer subjectId,
            @RequestParam(required = false) Integer grade,
            @RequestParam(required = false) Integer star,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        Map<String, Object> params = new HashMap<>();
        params.put("subjectId", subjectId);
        params.put("grade", grade);
        params.put("star", star);
        params.put("keyword", keyword);
        params.put("pageNum", pageNum);
        params.put("pageSize", pageSize);
        return Result.ok(questionService.findList(params));
    }

    @GetMapping("/{id}")
    public Result<Question> detail(@PathVariable Long id) {
        return Result.ok(questionService.findById(id));
    }

    /** 刷题抽题（学生端，不返回答案） */
    @PostMapping("/practice")
    public Result<List<PracticeVO>> practice(@RequestBody PracticeDTO dto) {
        return Result.ok(questionService.practice(dto));
    }

    /** 单题判分（刷题模式） */
    @PostMapping("/answer")
    public Result<AnswerVO> answer(@RequestBody AnswerDTO dto) {
        return Result.ok(questionService.answer(dto, UserContext.getUserId()));
    }

    /** 新增/修改题目（管理员） */
    @PostMapping("/save")
    public Result<?> save(@RequestBody Map<String, Object> body) {
        requireAdmin();
        Question q = new Question();
        q.setId(body.get("id") == null ? null : Long.valueOf(body.get("id").toString()));
        q.setSubjectId(Integer.valueOf(body.get("subjectId").toString()));
        q.setGrade(Integer.valueOf(body.get("grade").toString()));
        q.setStar(Integer.valueOf(body.get("star").toString()));
        q.setQType(body.get("qType") == null ? 1 : Integer.valueOf(body.get("qType").toString()));
        q.setTitle(body.get("title").toString());
        q.setAnswer(body.get("answer").toString().toUpperCase());
        q.setAnalysis(body.get("analysis") == null ? "" : body.get("analysis").toString());
        q.setKnowledgePoint(body.get("knowledgePoint") == null ? "" : body.get("knowledgePoint").toString());
        q.setSource("手动录入");
        List<String> options = new ArrayList<>();
        for (String k : new String[]{"A", "B", "C", "D"}) {
            Object v = body.get("option" + k);
            options.add(v == null ? "" : v.toString());
        }
        questionService.save(q, options);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        requireAdmin();
        questionService.delete(id);
        return Result.ok();
    }

    private void requireAdmin() {
        if (!"admin".equals(UserContext.getRole())) {
            throw new BusinessException(403, "需要管理员权限");
        }
    }
}
