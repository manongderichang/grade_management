package com.grade.utils;

import com.grade.dto.LoginUser;

/**
 * 当前请求的登录用户，由 AuthInterceptor 负责设置和清理。
 */
public final class UserHolder {

    private static final ThreadLocal<LoginUser> CURRENT = new ThreadLocal<>();

    private UserHolder() {
    }

    public static void set(LoginUser user) {
        CURRENT.set(user);
    }

    public static LoginUser get() {
        return CURRENT.get();
    }

    public static void clear() {
        CURRENT.remove();
    }
}
