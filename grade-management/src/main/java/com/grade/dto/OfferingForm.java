package com.grade.dto;

import lombok.Data;

import javax.validation.constraints.DecimalMax;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class OfferingForm {

    @NotNull(message = "请选择课程")
    private Long courseId;

    @NotNull(message = "请选择任课教师")
    private Long teacherId;

    @NotNull(message = "请选择班级")
    private Long classId;

    @NotNull(message = "请选择学期")
    private Long semesterId;

    @NotNull(message = "平时成绩比例不能为空")
    @DecimalMin(value = "0", message = "平时成绩比例不能小于 0")
    @DecimalMax(value = "100", message = "平时成绩比例不能超过 100")
    private BigDecimal usualRatio;

    @NotNull(message = "期末成绩比例不能为空")
    @DecimalMin(value = "0", message = "期末成绩比例不能小于 0")
    @DecimalMax(value = "100", message = "期末成绩比例不能超过 100")
    private BigDecimal examRatio;
}
