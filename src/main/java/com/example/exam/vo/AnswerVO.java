package com.example.exam.vo;

import lombok.Data;

/** 判题结果（刷题模式） */
@Data
public class AnswerVO {
    private Long questionId;
    private boolean correct;
    private String userAnswer;
    private String correctAnswer;
    private String analysis;
}
