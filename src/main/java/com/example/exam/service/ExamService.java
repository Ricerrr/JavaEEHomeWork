package com.example.exam.service;

import com.example.exam.common.PageResult;
import com.example.exam.dto.SubmitDTO;
import com.example.exam.entity.ExamRecord;
import com.example.exam.vo.AnswerVO;

import java.util.Map;

public interface ExamService {
    ExamRecord start(Long paperId, Long userId);
    AnswerVO submit(SubmitDTO dto, Long userId);
    ExamRecord detail(Long recordId, Long userId);
    PageResult<ExamRecord> history(Map<String, Object> params);
    Map<String, Object> statistics(Long userId);
}
