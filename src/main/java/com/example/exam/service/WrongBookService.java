package com.example.exam.service;

import com.example.exam.common.PageResult;
import com.example.exam.entity.Question;
import com.example.exam.entity.WrongBook;

import java.util.List;
import java.util.Map;

public interface WrongBookService {
    PageResult<WrongBook> findList(Map<String, Object> params);
    List<Question> practice(Map<String, Object> params);
    void markMastered(Long id);
    void delete(Long id);
    void clear(Long userId);
}
