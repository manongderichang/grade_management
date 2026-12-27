package com.grade.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 教学班（课程 + 教师 + 班级 + 学期）。
 */
@Data
public class CourseOffering {

    private Long id;
    private Long courseId;
    private String courseCode;
    private String courseName;
    private BigDecimal credit;
    private Long teacherId;
    private String teacherNo;
    private String teacherName;
    private Long classId;
    private String classCode;
    private String className;
    private String majorName;
    private Long semesterId;
    private String semesterCode;
    private String semesterName;
    private Integer semesterCurrent;
    private BigDecimal usualRatio;
    private BigDecimal examRatio;
    private LocalDateTime createdAt;
    private Long totalStudents;
    private Long gradedCount;
    private Long publishedCount;
    private BigDecimal avgScore;
    private String gradeStatus;
}
