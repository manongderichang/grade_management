package com.grade.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Major {

    private Long id;
    private String majorCode;
    private String majorName;
    private String collegeName;
    private Integer durationYears;
    private Long classCount;
    private LocalDateTime createdAt;
}
