package com.grade.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Teacher {

    private Long id;
    private Long userId;
    private String teacherNo;
    private String realName;
    private String title;
    private String collegeName;
    private String phone;
    private String username;
    private Integer status;
    private Long offeringCount;
    private LocalDateTime createdAt;
}
