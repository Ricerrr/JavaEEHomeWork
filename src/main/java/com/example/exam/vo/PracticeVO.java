package com.example.exam.vo;

import com.example.exam.entity.QuestionOption;
import lombok.Data;

import java.util.List;

/** 刷题时返回的题目（不含答案，做完后才返回） */
@Data
public class PracticeVO {
    private Long id;
    private Integer subjectId;
    private String subjectName;
    private Integer grade;
    private Integer star;
    private Integer qType;
    private String title;
    private String knowledgePoint;
    private List<QuestionOption> options;
}
