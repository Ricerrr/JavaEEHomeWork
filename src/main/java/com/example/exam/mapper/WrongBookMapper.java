package com.example.exam.mapper;

import com.example.exam.entity.WrongBook;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface WrongBookMapper {
    WrongBook findOne(@Param("userId") Long userId, @Param("questionId") Long questionId);
    int insert(WrongBook wb);
    int update(WrongBook wb);
    List<WrongBook> findList(@Param("params") Map<String, Object> params);
    long countList(@Param("params") Map<String, Object> params);
    int delete(@Param("id") Long id);
    int markMastered(@Param("id") Long id);
}
