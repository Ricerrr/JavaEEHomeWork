package com.example.exam.mapper;

import com.example.exam.entity.AnswerDetail;
import com.example.exam.entity.ExamRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface ExamMapper {
    int insertRecord(ExamRecord record);
    int updateRecord(ExamRecord record);
    ExamRecord findRecordById(@Param("id") Long id);
    List<ExamRecord> findRecords(@Param("params") Map<String, Object> params);
    long countRecords(@Param("params") Map<String, Object> params);
    int insertDetail(AnswerDetail detail);
    List<AnswerDetail> findDetails(@Param("recordId") Long recordId);
}
