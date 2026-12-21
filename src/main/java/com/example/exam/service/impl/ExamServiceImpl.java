package com.example.exam.service.impl;

import com.example.exam.common.BusinessException;
import com.example.exam.common.PageResult;
import com.example.exam.dto.SubmitDTO;
import com.example.exam.entity.*;
import com.example.exam.mapper.*;
import com.example.exam.service.ExamService;
import com.example.exam.vo.AnswerVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class ExamServiceImpl implements ExamService {

    @Autowired private ExamMapper examMapper;
    @Autowired private PaperMapper paperMapper;
    @Autowired private QuestionMapper questionMapper;
    @Autowired private WrongBookMapper wrongBookMapper;

    @Override
    @Transactional
    public ExamRecord start(Long paperId, Long userId) {
        Paper paper = paperMapper.findById(paperId);
        if (paper == null) throw new BusinessException("试卷不存在");
        ExamRecord record = new ExamRecord();
        record.setUserId(userId);
        record.setPaperId(paperId);
        record.setPaperTitle(paper.getTitle());
        record.setSubjectId(paper.getSubjectId());
        record.setGrade(paper.getGrade());
        record.setTotalScore(paper.getTotalScore());
        record.setQuestionCount(paper.getQuestionCount());
        record.setStatus(0);
        examMapper.insertRecord(record);
        return record;
    }

    @Override
    @Transactional
    public AnswerVO submit(SubmitDTO dto, Long userId) {
        ExamRecord record = examMapper.findRecordById(dto.getRecordId());
        if (record == null) throw new BusinessException("考试记录不存在");
        if (!record.getUserId().equals(userId)) throw new BusinessException("无权提交该考试");
        if (record.getStatus() == 1) throw new BusinessException("该考试已交卷，请勿重复提交");

        List<PaperQuestion> pqList = paperMapper.findQuestions(record.getPaperId());
        Map<Long, String> answers = dto.getAnswers() == null ? new HashMap<>() : dto.getAnswers();

        int totalScore = 0, correct = 0, wrong = 0;
        for (PaperQuestion pq : pqList) {
            Question q = questionMapper.findById(pq.getQuestionId());
            if (q == null) continue;
            String userAns = answers.get(q.getId());
            boolean isCorrect = userAns != null && userAns.equalsIgnoreCase(q.getAnswer());
            int score = isCorrect ? pq.getScore() : 0;
            totalScore += score;
            if (isCorrect) correct++; else wrong++;

            // 保存答题明细（快照题干、选项、解析，便于历史回看）
            AnswerDetail detail = new AnswerDetail();
            detail.setRecordId(record.getId());
            detail.setQuestionId(q.getId());
            detail.setUserAnswer(userAns == null ? "" : userAns);
            detail.setCorrectAnswer(q.getAnswer());
            detail.setIsCorrect(isCorrect ? 1 : 0);
            detail.setScore(score);
            detail.setTitle(q.getTitle());
            detail.setAnalysis(q.getAnalysis());
            detail.setOptions(buildOptionsText(q.getId()));
            examMapper.insertDetail(detail);

            // 错题归集
            if (!isCorrect) {
                saveWrongBook(userId, q.getId());
            }
        }

        record.setScore(totalScore);
        record.setCorrectCount(correct);
        record.setWrongCount(wrong);
        record.setSubmitTime(LocalDateTime.now());
        record.setStatus(1);
        examMapper.updateRecord(record);

        AnswerVO vo = new AnswerVO();
        vo.setCorrect(correct == pqList.size());
        vo.setCorrectAnswer(correct + "/" + pqList.size());
        vo.setAnalysis("得分：" + totalScore + " 分，答对 " + correct + " 题，答错 " + wrong + " 题");
        return vo;
    }

    @Override
    public ExamRecord detail(Long recordId, Long userId) {
        ExamRecord record = examMapper.findRecordById(recordId);
        if (record == null) throw new BusinessException("考试记录不存在");
        if (!record.getUserId().equals(userId)) throw new BusinessException("无权查看该记录");
        record.setDetails(examMapper.findDetails(recordId));
        record.setSubjectName(QuestionServiceImpl.subjectName(record.getSubjectId()));
        return record;
    }

    @Override
    public PageResult<ExamRecord> history(Map<String, Object> params) {
        int pageNum = params.get("pageNum") == null ? 1 : Integer.parseInt(params.get("pageNum").toString());
        int pageSize = params.get("pageSize") == null ? 10 : Integer.parseInt(params.get("pageSize").toString());
        params.put("offset", (pageNum - 1) * pageSize);
        params.put("pageSize", pageSize);
        List<ExamRecord> list = examMapper.findRecords(params);
        for (ExamRecord r : list) r.setSubjectName(QuestionServiceImpl.subjectName(r.getSubjectId()));
        long total = examMapper.countRecords(params);
        return new PageResult<>(list, total, pageNum, pageSize);
    }

    @Override
    public Map<String, Object> statistics(Long userId) {
        Map<String, Object> params = new HashMap<>();
        params.put("userId", userId);
        params.put("status", 1);
        params.put("pageNum", 1);
        params.put("pageSize", 10000);
        params.put("offset", 0);
        List<ExamRecord> all = examMapper.findRecords(params);

        Map<String, Object> result = new HashMap<>();
        result.put("totalExams", all.size());
        if (all.isEmpty()) {
            result.put("avgScore", 0);
            result.put("bestScore", 0);
            result.put("totalCorrect", 0);
            result.put("totalQuestions", 0);
            result.put("accuracy", 0);
            return result;
        }
        int sum = 0, best = 0, correct = 0, qcount = 0;
        for (ExamRecord r : all) {
            sum += r.getScore() == null ? 0 : r.getScore();
            best = Math.max(best, r.getScore() == null ? 0 : r.getScore());
            correct += r.getCorrectCount() == null ? 0 : r.getCorrectCount();
            qcount += r.getQuestionCount() == null ? 0 : r.getQuestionCount();
        }
        result.put("avgScore", Math.round(sum * 1.0 / all.size()));
        result.put("bestScore", best);
        result.put("totalCorrect", correct);
        result.put("totalQuestions", qcount);
        result.put("accuracy", qcount == 0 ? 0 : Math.round(correct * 100.0 / qcount));
        return result;
    }

    private String buildOptionsText(Long questionId) {
        List<QuestionOption> opts = optionMapper.findByQuestionId(questionId);
        StringBuilder sb = new StringBuilder();
        for (QuestionOption o : opts) {
            sb.append(o.getOptionKey()).append(". ").append(o.getOptionText()).append("\n");
        }
        return sb.toString();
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

    @Autowired private QuestionOptionMapper optionMapper;
}
