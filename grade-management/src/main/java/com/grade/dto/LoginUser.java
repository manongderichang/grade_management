package com.grade.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

/**
 * 登录后放入 Session 的当前用户信息。
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginUser implements Serializable {

    private static final long serialVersionUID = 1L;

    /** sys_user.id */
    private Long userId;
    /** 学生 id 或教师 id；管理员为空 */
    private Long bizId;
    private String username;
    private String realName;
    private String role;
    private String className;
    private String majorName;
}
