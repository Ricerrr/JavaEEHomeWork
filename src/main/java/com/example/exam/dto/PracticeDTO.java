package com.example.exam.dto;

import lombok.Data;

/** 刷题/抽题筛选条件 */
@Data
public class PracticeDTO {
    private Integer subjectId;
    private Integer grade;
    private Integer star;
    private Integer qType;
    private Integer limit = 10;
}
