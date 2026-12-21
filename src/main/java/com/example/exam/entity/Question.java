package com.example.exam.entity;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class Question {
    private Long id;
    private Integer subjectId;
    private Integer grade;
    private Integer star;
    private Integer qType;
    private String title;
    private String answer;
    private String analysis;
    private String knowledgePoint;
    private String source;
    private Integer status;
    private LocalDateTime createTime;

    // 非表字段：选项列表、题目标识（用于请求校验）
    private List<QuestionOption> options;
    private String subjectName;
}
