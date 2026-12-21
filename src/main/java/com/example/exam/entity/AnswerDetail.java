package com.example.exam.entity;

import lombok.Data;

@Data
public class AnswerDetail {
    private Long id;
    private Long recordId;
    private Long questionId;
    private String userAnswer;
    private String correctAnswer;
    private Integer isCorrect;
    private Integer score;
    private String title;
    private String options;
    private String analysis;
}
