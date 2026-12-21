package com.example.exam.entity;

import lombok.Data;

@Data
public class PaperQuestion {
    private Long id;
    private Long paperId;
    private Long questionId;
    private Integer score;
    private Integer sort;

    // 非表字段：组卷时带出的题目详情
    private Question question;
}
