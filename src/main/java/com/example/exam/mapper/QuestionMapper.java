package com.example.exam.mapper;

import com.example.exam.entity.Question;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface QuestionMapper {
    List<Question> findList(@Param("params") Map<String, Object> params);
    long countList(@Param("params") Map<String, Object> params);
    Question findById(@Param("id") Long id);
    List<Question> findRandom(@Param("params") Map<String, Object> params);
    int insert(Question question);
    int update(Question question);
    int delete(@Param("id") Long id);
}
