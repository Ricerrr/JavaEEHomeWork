package com.example.exam.service;

import com.example.exam.dto.AutoPaperDTO;
import com.example.exam.entity.Paper;
import com.example.exam.vo.PracticeVO;

import java.util.List;
import java.util.Map;

public interface PaperService {
    List<Paper> findList(Map<String, Object> params);
    Paper findById(Long id);
    List<PracticeVO> findQuestions(Long paperId);
    Paper autoGenerate(AutoPaperDTO dto, Long userId);
    void delete(Long id);
}
