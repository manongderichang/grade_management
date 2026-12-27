package com.grade.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Student {

    private Long id;
    private Long userId;
    private String studentNo;
    private String realName;
    private String gender;
    private Long classId;
    private String className;
    private String majorName;
    private Integer gradeYear;
    private String phone;
    private String username;
    private Integer status;
    private LocalDateTime createdAt;
}
