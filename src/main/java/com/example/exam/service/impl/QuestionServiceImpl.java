package com.example.exam.service.impl;

import com.example.exam.common.BusinessException;
import com.example.exam.common.PageResult;
import com.example.exam.dto.AnswerDTO;
import com.example.exam.dto.PracticeDTO;
import com.example.exam.entity.Question;
import com.example.exam.entity.QuestionOption;
import com.example.exam.entity.WrongBook;
import com.example.exam.mapper.QuestionMapper;
import com.example.exam.mapper.QuestionOptionMapper;
import com.example.exam.mapper.WrongBookMapper;
import com.example.exam.service.QuestionService;
import com.example.exam.vo.AnswerVO;
import com.example.exam.vo.PracticeVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class QuestionServiceImpl implements QuestionService {

    @Autowired private QuestionMapper questionMapper;
    @Autowired private QuestionOptionMapper optionMapper;
    @Autowired private WrongBookMapper wrongBookMapper;

    @Override
    public PageResult<Question> findList(Map<String, Object> params) {
        int pageNum = params.get("pageNum") == null ? 1 : Integer.parseInt(params.get("pageNum").toString());
        int pageSize = params.get("pageSize") == null ? 10 : Integer.parseInt(params.get("pageSize").toString());
        params.put("offset", (pageNum - 1) * pageSize);
        params.put("pageSize", pageSize);
        List<Question> list = questionMapper.findList(params);
        long total = questionMapper.countList(params);
        return new PageResult<>(list, total, pageNum, pageSize);
    }

    @Override
    public Question findById(Long id) {
        Question q = questionMapper.findById(id);
        if (q == null) throw new BusinessException("题目不存在");
        q.setOptions(optionMapper.findByQuestionId(id));
        return q;
    }

    @Override
    @Transactional
    public void save(Question question, List<String> options) {
        if (question.getId() == null) {
            question.setStatus(1);
            questionMapper.insert(question);
        } else {
            questionMapper.update(question);
            optionMapper.deleteByQuestionId(question.getId());
        }
        if (options != null && question.getId() != null) {
            String[] keys = {"A", "B", "C", "D", "E", "F"};
            for (int i = 0; i < options.size() && i < keys.length; i++) {
                if (options.get(i) == null || options.get(i).isBlank()) continue;
                QuestionOption opt = new QuestionOption();
                opt.setQuestionId(question.getId());
                opt.setOptionKey(keys[i]);
                opt.setOptionText(options.get(i));
                optionMapper.insert(opt);
            }
        }
    }

    @Override
    @Transactional
    public void delete(Long id) {
        optionMapper.deleteByQuestionId(id);
        questionMapper.delete(id);
    }

    @Override
    public List<PracticeVO> practice(PracticeDTO dto) {
        Map<String, Object> params = new HashMap<>();
        params.put("subjectId", dto.getSubjectId());
        params.put("grade", dto.getGrade());
        params.put("star", dto.getStar());
        params.put("qType", dto.getQType());
        params.put("limit", dto.getLimit() == null ? 10 : dto.getLimit());
        List<Question> questions = questionMapper.findRandom(params);
        List<PracticeVO> result = new ArrayList<>();
        for (Question q : questions) {
            result.add(toPracticeVO(q));
        }
        if (result.isEmpty()) {
            throw new BusinessException("该筛选条件下暂无题目，请调整年级/科目/难度");
        }
        return result;
    }

    @Override
    @Transactional
    public AnswerVO answer(AnswerDTO dto, Long userId) {
        Question q = questionMapper.findById(dto.getQuestionId());
        if (q == null) throw new BusinessException("题目不存在");
        boolean correct = q.getAnswer().equalsIgnoreCase(dto.getUserAnswer());
        if (!correct && userId != null) {
            saveWrongBook(userId, q.getId());
        }
        AnswerVO vo = new AnswerVO();
        vo.setQuestionId(q.getId());
        vo.setCorrect(correct);
        vo.setUserAnswer(dto.getUserAnswer());
        vo.setCorrectAnswer(q.getAnswer());
        vo.setAnalysis(q.getAnalysis());
        return vo;
    }

    private void saveWrongBook(Long userId, Long questionId) {
        WrongBook exist = wrongBookMapper.findOne(userId, questionId);
        if (exist == null) {
            WrongBook wb = new WrongBook();
            wb.setUserId(userId);
            wb.setQuestionId(questionId);
            wb.setWrongCount(1);
            wb.setIsMastered(0);
            wrongBookMapper.insert(wb);
        } else {
            wrongBookMapper.update(exist);
        }
    }

    private PracticeVO toPracticeVO(Question q) {
        PracticeVO vo = new PracticeVO();
        vo.setId(q.getId());
        vo.setSubjectId(q.getSubjectId());
        vo.setGrade(q.getGrade());
        vo.setStar(q.getStar());
        vo.setQType(q.getQType());
        vo.setTitle(q.getTitle());
        vo.setKnowledgePoint(q.getKnowledgePoint());
        vo.setSubjectName(subjectName(q.getSubjectId()));
        vo.setOptions(optionMapper.findByQuestionId(q.getId()));
        return vo;
    }

    public static String subjectName(Integer subjectId) {
        if (subjectId == null) return "";
        return switch (subjectId) {
            case 1 -> "语文";
            case 2 -> "数学";
            case 3 -> "英语";
            default -> "未知";
        };
    }
}
