package com.grade.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ClassInfo {

    private Long id;
    private String classCode;
    private String className;
    private Long majorId;
    private String majorName;
    private Integer gradeYear;
    private String advisor;
    private Long studentCount;
    private LocalDateTime createdAt;
}
