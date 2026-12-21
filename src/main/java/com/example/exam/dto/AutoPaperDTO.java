package com.example.exam.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/** 自动组卷参数 */
@Data
public class AutoPaperDTO {
    @NotNull(message = "科目不能为空")
    private Integer subjectId;

    @NotNull(message = "年级不能为空")
    private Integer grade;

    private Integer star;          // 可选，不传则各难度混合
    private Integer questionCount = 10;
    private Integer duration = 30;
    private String title;
}
