package com.example.exam.entity;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ExamRecord {
    private Long id;
    private Long userId;
    private Long paperId;
    private String paperTitle;
    private Integer subjectId;
    private Integer grade;
    private Integer totalScore;
    private Integer score;
    private Integer correctCount;
    private Integer wrongCount;
    private Integer questionCount;
    private LocalDateTime startTime;
    private LocalDateTime submitTime;
    private Integer status;

    private String subjectName;
    private List<AnswerDetail> details;
}
