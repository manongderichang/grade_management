package com.grade.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Data
public class ClassForm {

    @NotBlank(message = "班级代码不能为空")
    @Size(max = 20, message = "班级代码不能超过 20 个字符")
    private String classCode;

    @NotBlank(message = "班级名称不能为空")
    @Size(max = 50, message = "班级名称不能超过 50 个字符")
    private String className;

    @NotNull(message = "请选择所属专业")
    private Long majorId;

    @NotNull(message = "入学年份不能为空")
    @Min(value = 2000, message = "入学年份不合法")
    @Max(value = 2100, message = "入学年份不合法")
    private Integer gradeYear;

    @Size(max = 40, message = "辅导员姓名不能超过 40 个字符")
    private String advisor;
}
