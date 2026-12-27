package com.grade.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;

@Data
public class StudentForm {

    @NotBlank(message = "学号不能为空")
    @Pattern(regexp = "^[A-Za-z0-9]{4,20}$", message = "学号必须为 4-20 位字母或数字")
    private String studentNo;

    @NotBlank(message = "姓名不能为空")
    @Size(max = 40, message = "姓名不能超过 40 个字符")
    private String realName;

    @NotBlank(message = "请选择性别")
    @Pattern(regexp = "^(男|女)$", message = "性别只能为男或女")
    private String gender;

    @NotNull(message = "请选择班级")
    private Long classId;

    @Size(max = 20, message = "手机号不能超过 20 个字符")
    private String phone;

    @NotNull(message = "请选择账号状态")
    @Min(value = 0, message = "状态值不合法")
    @Max(value = 1, message = "状态值不合法")
    private Integer status = 1;
}
