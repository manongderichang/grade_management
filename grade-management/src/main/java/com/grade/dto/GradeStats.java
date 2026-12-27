package com.grade.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class GradeStats {

    private Long publishedCount;
    private BigDecimal avgScore;
    private Long passCount;
}
