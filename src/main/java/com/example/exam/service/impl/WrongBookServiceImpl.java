package com.example.exam.service.impl;

import com.example.exam.common.PageResult;
import com.example.exam.entity.Question;
import com.example.exam.entity.QuestionOption;
import com.example.exam.entity.WrongBook;
import com.example.exam.mapper.QuestionMapper;
import com.example.exam.mapper.QuestionOptionMapper;
import com.example.exam.mapper.WrongBookMapper;
import com.example.exam.service.WrongBookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class WrongBookServiceImpl implements WrongBookService {

    @Autowired private WrongBookMapper wrongBookMapper;
    @Autowired private QuestionMapper questionMapper;
    @Autowired private QuestionOptionMapper optionMapper;

    @Override
    public PageResult<WrongBook> findList(Map<String, Object> params) {
        int pageNum = params.get("pageNum") == null ? 1 : Integer.parseInt(params.get("pageNum").toString());
        int pageSize = params.get("pageSize") == null ? 10 : Integer.parseInt(params.get("pageSize").toString());
        params.put("offset", (pageNum - 1) * pageSize);
        params.put("pageSize", pageSize);
        List<WrongBook> list = wrongBookMapper.findList(params);
        for (WrongBook wb : list) {
            Question q = questionMapper.findById(wb.getQuestionId());
            if (q != null) q.setOptions(optionMapper.findByQuestionId(q.getId()));
            wb.setQuestion(q);
        }
        long total = wrongBookMapper.countList(params);
        return new PageResult<>(list, total, pageNum, pageSize);
    }

    @Override
    public List<Question> practice(Map<String, Object> params) {
        List<WrongBook> list = wrongBookMapper.findList(params);
        List<Question> result = new ArrayList<>();
        for (WrongBook wb : list) {
            Question q = questionMapper.findById(wb.getQuestionId());
            if (q != null) {
                q.setOptions(optionMapper.findByQuestionId(q.getId()));
                result.add(q);
            }
        }
        return result;
    }

    @Override
    @Transactional
    public void markMastered(Long id) {
        wrongBookMapper.markMastered(id);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        wrongBookMapper.delete(id);
    }

    @Override
    @Transactional
    public void clear(Long userId) {
        Map<String, Object> params = new java.util.HashMap<>();
        params.put("userId", userId);
        params.put("isMastered", "");
        params.put("subjectId", "");
        params.put("offset", 0);
        params.put("pageSize", 100000);
        List<WrongBook> list = wrongBookMapper.findList(params);
        for (WrongBook wb : list) wrongBookMapper.delete(wb.getId());
    }
}
