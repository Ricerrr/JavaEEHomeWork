package com.example.exam.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.Map;

/** 交卷参数：recordId + 答案表(questionId -> 选项字母) */
@Data
public class SubmitDTO {
    @NotNull(message = "考试记录ID不能为空")
    private Long recordId;

    private Map<Long, String> answers;
}
