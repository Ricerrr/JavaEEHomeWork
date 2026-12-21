package com.example.exam.controller;

import com.example.exam.common.BusinessException;
import com.example.exam.common.Result;
import com.example.exam.common.UserContext;
import com.example.exam.dto.AutoPaperDTO;
import com.example.exam.entity.Paper;
import com.example.exam.service.PaperService;
import com.example.exam.vo.PracticeVO;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/papers")
public class PaperController {

    @Autowired
    private PaperService paperService;

    @GetMapping
    public Result<List<Paper>> list(@RequestParam(required = false) Integer subjectId,
                                    @RequestParam(required = false) Integer grade) {
        Map<String, Object> params = new HashMap<>();
        params.put("subjectId", subjectId);
        params.put("grade", grade);
        return Result.ok(paperService.findList(params));
    }

    @GetMapping("/{id}")
    public Result<Paper> detail(@PathVariable Long id) {
        return Result.ok(paperService.findById(id));
    }

    /** 开始考试时拉取题目（不含答案） */
    @GetMapping("/{id}/questions")
    public Result<List<PracticeVO>> questions(@PathVariable Long id) {
        return Result.ok(paperService.findQuestions(id));
    }

    /** 自动组卷（管理员） */
    @PostMapping("/auto-generate")
    public Result<Paper> autoGenerate(@Valid @RequestBody AutoPaperDTO dto) {
        requireAdmin();
        return Result.ok(paperService.autoGenerate(dto, UserContext.getUserId()));
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        requireAdmin();
        paperService.delete(id);
        return Result.ok();
    }

    private void requireAdmin() {
        if (!"admin".equals(UserContext.getRole())) {
            throw new BusinessException(403, "需要管理员权限");
        }
    }
}
