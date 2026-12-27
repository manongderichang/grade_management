package com.grade.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class MyGradeRow {

    private Long id;
    private String courseCode;
    private String courseName;
    private BigDecimal credit;
    private BigDecimal usualScore;
    private BigDecimal examScore;
    private BigDecimal totalScore;
    private BigDecimal gradePoint;
    private String letterGrade;
    private String teacherName;
    private Long semesterId;
    private String semesterName;
    private Long classId;
    private String className;
    private String majorName;
}
