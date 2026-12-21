package com.example.exam.entity;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class Paper {
    private Long id;
    private String title;
    private Integer subjectId;
    private Integer grade;
    private Integer totalScore;
    private Integer questionCount;
    private Integer duration;
    private Long createBy;
    private LocalDateTime createTime;

    private List<PaperQuestion> questions;
    private String subjectName;
}
