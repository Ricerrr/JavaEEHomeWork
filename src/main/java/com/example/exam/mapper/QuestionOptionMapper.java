package com.example.exam.mapper;

import com.example.exam.entity.QuestionOption;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface QuestionOptionMapper {
    List<QuestionOption> findByQuestionId(@Param("questionId") Long questionId);
    int insert(QuestionOption option);
    int deleteByQuestionId(@Param("questionId") Long questionId);
}
