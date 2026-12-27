package com.grade.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class GradeSheetRow {

    private Long id;
    private Long offeringId;
    private Long studentId;
    private String studentNo;
    private String studentName;
    private BigDecimal usualScore;
    private BigDecimal examScore;
    private BigDecimal totalScore;
    private BigDecimal gradePoint;
    private String letterGrade;
    private String status;
    private LocalDateTime updatedAt;
}
