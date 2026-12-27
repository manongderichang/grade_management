package com.grade.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Course {

    private Long id;
    private String courseCode;
    private String courseName;
    private BigDecimal credit;
    private Integer totalHours;
    private String courseType;
    private String collegeName;
    private Long offeringCount;
    private LocalDateTime createdAt;
}
