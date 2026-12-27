package com.grade.dto;

import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.time.LocalDate;

@Data
public class SemesterForm {

    @NotBlank(message = "学期代码不能为空")
    @Size(max = 20, message = "学期代码不能超过 20 个字符")
    private String semesterCode;

    @NotBlank(message = "学期名称不能为空")
    @Size(max = 50, message = "学期名称不能超过 50 个字符")
    private String semesterName;

    @NotNull(message = "开始日期不能为空")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate startDate;

    @NotNull(message = "结束日期不能为空")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate endDate;

    @NotNull(message = "请选择是否当前学期")
    @Min(value = 0, message = "当前学期标记不合法")
    @Max(value = 1, message = "当前学期标记不合法")
    private Integer isCurrent = 0;
}
