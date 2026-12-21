package com.example.exam.dto;

import lombok.Data;

/** 单题作答（刷题模式） */
@Data
public class AnswerDTO {
    private Long questionId;
    private String userAnswer;
}
