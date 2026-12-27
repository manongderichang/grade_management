package com.grade.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;

@Data
public class TeacherForm {

    @NotBlank(message = "工号不能为空")
    @Pattern(regexp = "^[A-Za-z0-9]{3,20}$", message = "工号必须为 3-20 位字母或数字")
    private String teacherNo;

    @NotBlank(message = "姓名不能为空")
    @Size(max = 40, message = "姓名不能超过 40 个字符")
    private String realName;

    @NotBlank(message = "请选择职称")
    @Size(max = 20, message = "职称不能超过 20 个字符")
    private String title;

    @NotBlank(message = "所属学院不能为空")
    @Size(max = 50, message = "学院名称不能超过 50 个字符")
    private String collegeName;

    @Size(max = 20, message = "手机号不能超过 20 个字符")
    private String phone;

    @NotNull(message = "请选择账号状态")
    @Min(value = 0, message = "状态值不合法")
    @Max(value = 1, message = "状态值不合法")
    private Integer status = 1;
}
