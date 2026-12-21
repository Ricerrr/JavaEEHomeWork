package com.example.exam.service.impl;

import com.example.exam.common.BusinessException;
import com.example.exam.dto.AutoPaperDTO;
import com.example.exam.entity.Paper;
import com.example.exam.entity.PaperQuestion;
import com.example.exam.entity.Question;
import com.example.exam.entity.QuestionOption;
import com.example.exam.mapper.PaperMapper;
import com.example.exam.mapper.QuestionMapper;
import com.example.exam.mapper.QuestionOptionMapper;
import com.example.exam.service.PaperService;
import com.example.exam.vo.PracticeVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class PaperServiceImpl implements PaperService {

    @Autowired private PaperMapper paperMapper;
    @Autowired private QuestionMapper questionMapper;
    @Autowired private QuestionOptionMapper optionMapper;

    @Override
    public List<Paper> findList(Map<String, Object> params) {
        return paperMapper.findList(params);
    }

    @Override
    public Paper findById(Long id) {
        Paper p = paperMapper.findById(id);
        if (p == null) throw new BusinessException("试卷不存在");
        return p;
    }

    @Override
    public List<PracticeVO> findQuestions(Long paperId) {
        List<PaperQuestion> pqList = paperMapper.findQuestions(paperId);
        List<PracticeVO> result = new ArrayList<>();
        for (PaperQuestion pq : pqList) {
            Question q = questionMapper.findById(pq.getQuestionId());
            if (q == null) continue;
            PracticeVO vo = new PracticeVO();
            vo.setId(q.getId());
            vo.setSubjectId(q.getSubjectId());
            vo.setGrade(q.getGrade());
            vo.setStar(q.getStar());
            vo.setQType(q.getQType());
            vo.setTitle(q.getTitle());
            vo.setKnowledgePoint(q.getKnowledgePoint());
            vo.setSubjectName(QuestionServiceImpl.subjectName(q.getSubjectId()));
            vo.setOptions(optionMapper.findByQuestionId(q.getId()));
            result.add(vo);
        }
        return result;
    }

    @Override
    @Transactional
    public Paper autoGenerate(AutoPaperDTO dto, Long userId) {
        int count = dto.getQuestionCount() == null ? 10 : dto.getQuestionCount();
        Map<String, Object> params = new HashMap<>();
        params.put("subjectId", dto.getSubjectId());
        params.put("grade", dto.getGrade());
        params.put("star", dto.getStar());
        params.put("limit", count);
        List<Question> questions = questionMapper.findRandom(params);
        if (questions.size() < count) {
            throw new BusinessException("该条件下题目不足（需要" + count + "题，仅找到" + questions.size() + "题），请调整筛选条件");
        }
        int perScore = 100 / count;
        Paper paper = new Paper();
        paper.setTitle(dto.getTitle() == null || dto.getTitle().isBlank()
                ? QuestionServiceImpl.subjectName(dto.getSubjectId()) + dto.getGrade() + "年级·智能组卷"
                : dto.getTitle());
        paper.setSubjectId(dto.getSubjectId());
        paper.setGrade(dto.getGrade());
        paper.setTotalScore(perScore * count);
        paper.setQuestionCount(count);
        paper.setDuration(dto.getDuration() == null ? 30 : dto.getDuration());
        paper.setCreateBy(userId);
        paperMapper.insert(paper);

        int sort = 1;
        for (Question q : questions) {
            PaperQuestion pq = new PaperQuestion();
            pq.setPaperId(paper.getId());
            pq.setQuestionId(q.getId());
            pq.setScore(perScore);
            pq.setSort(sort++);
            paperMapper.insertPaperQuestion(pq);
        }
        return paper;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        paperMapper.deletePaperQuestions(id);
        paperMapper.delete(id);
    }
}
