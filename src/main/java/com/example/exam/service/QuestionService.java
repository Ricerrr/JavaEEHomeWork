package com.example.exam.service;

import com.example.exam.common.PageResult;
import com.example.exam.dto.AnswerDTO;
import com.example.exam.dto.PracticeDTO;
import com.example.exam.entity.Question;
import com.example.exam.vo.AnswerVO;
import com.example.exam.vo.PracticeVO;

import java.util.List;
import java.util.Map;

public interface QuestionService {
    PageResult<Question> findList(Map<String, Object> params);
    Question findById(Long id);
    void save(Question question, List<String> options);
    void delete(Long id);
    List<PracticeVO> practice(PracticeDTO dto);
    AnswerVO answer(AnswerDTO dto, Long userId);
}
