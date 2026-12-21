package com.example.exam.controller;

import com.example.exam.common.PageResult;
import com.example.exam.common.Result;
import com.example.exam.common.UserContext;
import com.example.exam.dto.AutoPaperDTO;
import com.example.exam.dto.SubmitDTO;
import com.example.exam.entity.ExamRecord;
import com.example.exam.service.ExamService;
import com.example.exam.service.PaperService;
import com.example.exam.vo.AnswerVO;
import com.example.exam.vo.PracticeVO;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/exam")
public class ExamController {

    @Autowired private ExamService examService;
    @Autowired private PaperService paperService;

    /** 学生端快速开始考试：按条件组卷并直接开考，返回题目 */
    @PostMapping("/quick-start")
    public Result<Map<String, Object>> quickStart(@Valid @RequestBody AutoPaperDTO dto) {
        Long userId = UserContext.getUserId();
        var paper = paperService.autoGenerate(dto, userId);
        ExamRecord record = examService.start(paper.getId(), userId);
        List<PracticeVO> questions = paperService.findQuestions(paper.getId());
        Map<String, Object> data = new HashMap<>();
        data.put("recordId", record.getId());
        data.put("paperId", paper.getId());
        data.put("title", paper.getTitle());
        data.put("duration", paper.getDuration());
        data.put("totalScore", paper.getTotalScore());
        data.put("questions", questions);
        return Result.ok(data);
    }

    /** 从已有试卷开始考试 */
    @PostMapping("/start/{paperId}")
    public Result<ExamRecord> start(@PathVariable Long paperId) {
        return Result.ok(examService.start(paperId, UserContext.getUserId()));
    }

    /** 交卷判分 */
    @PostMapping("/submit")
    public Result<AnswerVO> submit(@Valid @RequestBody SubmitDTO dto) {
        return Result.ok(examService.submit(dto, UserContext.getUserId()));
    }

    /** 考试详情（含逐题解析） */
    @GetMapping("/record/{id}")
    public Result<ExamRecord> detail(@PathVariable Long id) {
        return Result.ok(examService.detail(id, UserContext.getUserId()));
    }

    /** 历史考试记录 */
    @GetMapping("/history")
    public Result<PageResult<ExamRecord>> history(
            @RequestParam(required = false) Integer subjectId,
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize) {
        Map<String, Object> params = new HashMap<>();
        params.put("userId", UserContext.getUserId());
        params.put("subjectId", subjectId);
        params.put("status", 1);
        params.put("pageNum", pageNum);
        params.put("pageSize", pageSize);
        return Result.ok(examService.history(params));
    }

    /** 成绩统计 */
    @GetMapping("/statistics")
    public Result<Map<String, Object>> statistics() {
        return Result.ok(examService.statistics(UserContext.getUserId()));
    }
}
