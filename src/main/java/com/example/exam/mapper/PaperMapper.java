package com.example.exam.mapper;

import com.example.exam.entity.Paper;
import com.example.exam.entity.PaperQuestion;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface PaperMapper {
    List<Paper> findList(@Param("params") Map<String, Object> params);
    Paper findById(@Param("id") Long id);
    int insert(Paper paper);
    int delete(@Param("id") Long id);
    int insertPaperQuestion(PaperQuestion pq);
    List<PaperQuestion> findQuestions(@Param("paperId") Long paperId);
    int deletePaperQuestions(@Param("paperId") Long paperId);
}
