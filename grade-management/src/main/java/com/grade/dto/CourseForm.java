package com.grade.dto;

import lombok.Data;

import javax.validation.constraints.DecimalMax;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.Digits;
import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.math.BigDecimal;

@Data
public class CourseForm {

    @NotBlank(message = "课程代码不能为空")
    @Size(max = 20, message = "课程代码不能超过 20 个字符")
    private String courseCode;

    @NotBlank(message = "课程名称不能为空")
    @Size(max = 60, message = "课程名称不能超过 60 个字符")
    private String courseName;

    @NotNull(message = "学分不能为空")
    @DecimalMin(value = "0.5", message = "学分至少为 0.5")
    @DecimalMax(value = "20.0", message = "学分不能超过 20")
    @Digits(integer = 3, fraction = 1, message = "学分最多保留 1 位小数")
    private BigDecimal credit;

    @NotNull(message = "学时不能为空")
    @Min(value = 4, message = "学时至少为 4")
    @Max(value = 300, message = "学时不能超过 300")
    private Integer totalHours;

    @NotBlank(message = "课程性质不能为空")
    @Size(max = 20, message = "课程性质不能超过 20 个字符")
    private String courseType;

    @NotBlank(message = "开课学院不能为空")
    @Size(max = 50, message = "学院名称不能超过 50 个字符")
    private String collegeName;
}
