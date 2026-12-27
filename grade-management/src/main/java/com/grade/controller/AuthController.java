package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.dto.LoginRequest;
import com.grade.dto.LoginUser;
import com.grade.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import javax.validation.Valid;

/**
 * 认证控制器。
 * 提供登录、退出和获取当前登录用户信息的接口。
 * 登录成功后创建新 Session 并写入 LoginUser，退出时销毁 Session。
 */
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    public static final String SESSION_KEY = "LOGIN_USER";

    private final AuthService authService;

    /**
     * 登录接口。
     * 接收用户名和密码，调用 AuthService.login() 进行登录，并返回登录结果。
     * 如果登录成功，创建新的 Session 并写入 LoginUser。
     *
     * @param request  登录请求，包含用户名和密码
     * @param httpRequest HTTP 请求对象，用于创建 Session
     * @return 登录结果，包含登录用户信息
     */
    @PostMapping("/login")
    public ApiResponse<LoginUser> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        LoginUser user = authService.login(request.getUsername(), request.getPassword());

        // 登录成功后重建 Session，避免会话固定攻击
        HttpSession oldSession = httpRequest.getSession(false);
        if (oldSession != null) {
            oldSession.invalidate();
        }
        HttpSession session = httpRequest.getSession(true);
        session.setAttribute(SESSION_KEY, user);
        return ApiResponse.success(user);
    }

    /**
     * 退出接口。
     * 销毁当前 Session。
     *
     * @param httpRequest HTTP 请求对象，用于销毁 Session
     * @return 退出结果
     */
    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletRequest httpRequest) {
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ApiResponse.success();
    }

    @GetMapping("/me")
    public ApiResponse<LoginUser> me() {
        return ApiResponse.success(com.grade.utils.UserHolder.get());
    }
}
