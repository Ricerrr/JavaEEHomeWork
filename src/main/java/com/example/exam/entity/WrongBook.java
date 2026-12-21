package com.example.exam.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class WrongBook {
    private Long id;
    private Long userId;
    private Long questionId;
    private Integer wrongCount;
    private LocalDateTime lastWrongTime;
    private Integer isMastered;

    // 非表字段
    private Question question;
}
