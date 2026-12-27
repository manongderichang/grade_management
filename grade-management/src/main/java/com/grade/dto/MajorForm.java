package com.grade.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Data
public class MajorForm {

    @NotBlank(message = "专业代码不能为空")
    @Size(max = 20, message = "专业代码不能超过 20 个字符")
    private String majorCode;

    @NotBlank(message = "专业名称不能为空")
    @Size(max = 50, message = "专业名称不能超过 50 个字符")
    private String majorName;

    @NotBlank(message = "所属学院不能为空")
    @Size(max = 50, message = "学院名称不能超过 50 个字符")
    private String collegeName;

    @NotNull(message = "学制不能为空")
    @Min(value = 2, message = "学制至少为 2 年")
    @Max(value = 8, message = "学制最多为 8 年")
    private Integer durationYears;
}
