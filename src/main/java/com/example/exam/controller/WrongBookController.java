package com.example.exam.controller;

import com.example.exam.common.PageResult;
import com.example.exam.common.Result;
import com.example.exam.common.UserContext;
import com.example.exam.entity.Question;
import com.example.exam.entity.WrongBook;
import com.example.exam.service.WrongBookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wrong-book")
public class WrongBookController {

    @Autowired
    private WrongBookService wrongBookService;

    @GetMapping
    public Result<PageResult<WrongBook>> list(
            @RequestParam(required = false) Integer subjectId,
            @RequestParam(required = false) Integer isMastered,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        Map<String, Object> params = new HashMap<>();
        params.put("userId", UserContext.getUserId());
        params.put("subjectId", subjectId);
        params.put("isMastered", isMastered);
        params.put("pageNum", pageNum);
        params.put("pageSize", pageSize);
        return Result.ok(wrongBookService.findList(params));
    }

    /** 错题重练：抽出错题题目（含答案外的题目信息） */
    @GetMapping("/practice")
    public Result<List<Question>> practice(@RequestParam(required = false) Integer subjectId) {
        Map<String, Object> params = new HashMap<>();
        params.put("userId", UserContext.getUserId());
        params.put("subjectId", subjectId);
        params.put("isMastered", 0);
        params.put("offset", 0);
        params.put("pageSize", 50);
        return Result.ok(wrongBookService.practice(params));
    }

    @PutMapping("/{id}/mastered")
    public Result<?> markMastered(@PathVariable Long id) {
        wrongBookService.markMastered(id);
        return Result.ok();
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        wrongBookService.delete(id);
        return Result.ok();
    }

    @DeleteMapping("/clear")
    public Result<?> clear() {
        wrongBookService.clear(UserContext.getUserId());
        return Result.ok();
    }
}
