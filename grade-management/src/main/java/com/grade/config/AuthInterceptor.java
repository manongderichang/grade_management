package com.grade.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.grade.dto.ApiResponse;
import com.grade.dto.LoginUser;
import com.grade.utils.RequireRole;
import com.grade.utils.Role;
import com.grade.utils.UserHolder;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

/**
 * 登录校验 + 角色校验。
 */
@Component
@RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {

    private final ObjectMapper objectMapper;

    /**
     * 在请求处理之前，进行登录校验和角色校验。
     *
     * @param request  当前请求
     * @param response 当前响应
     * @param handler  被调用的处理器
     * @return 如果登录校验和角色校验都通过，则返回 true；否则返回 false
     * @throws Exception 可以抛出任何异常，由 Spring 框架统一处理
     */
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 跨域请求会先发送一个 OPTIONS 请求，这里直接返回 true
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        // 获取当前会话中的登录用户
        HttpSession session = request.getSession(false);
        // 如果会话不存在或会话中没有登录用户，则返回 false
        Object attr = session == null ? null : session.getAttribute("LOGIN_USER");
        if (!(attr instanceof LoginUser)) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "登录已失效，请重新登录");
            return false;
        }
        // 获取当前登录用户
        LoginUser user = (LoginUser) attr;
        // 获取当前处理器方法上的 RequireRole 注解
        if (handler instanceof HandlerMethod) {
            HandlerMethod handlerMethod = (HandlerMethod) handler;
            RequireRole requirement = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getMethod(), RequireRole.class);
            // 如果方法上没有 RequireRole 注解，则检查类上是否有关注解
            if (requirement == null) {
                requirement = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getBeanType(), RequireRole.class);
            }
            // 如果有 RequireRole 注解，则检查当前用户是否具有指定角色
            if (requirement != null && !hasRole(user, requirement.value())) {
                // 如果当前用户没有指定角色，则返回 false
                writeError(response, HttpServletResponse.SC_FORBIDDEN, "当前账号无权访问该功能");
                return false;
            }
        }
        UserHolder.set(user);
        return true;
    }

    /**
     * 请求处理完成后，清理当前线程中保存的登录用户。
     * Tomcat 会复用工作线程，如果不清理，可能导致下一个请求误用到上一个请求的用户信息。
     *
     * @param request  当前请求
     * @param response 当前响应
     * @param handler  被调用的处理器
     * @param ex       请求处理过程中抛出的异常；正常结束时为 null
     */
    @Override
    public void afterCompletion(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler,
            Exception ex) {
        UserHolder.clear();
    }

    /**
     * 判断当前登录用户是否具有指定角色。
     *
     * @param user    当前登录用户
     * @param allowed 允许的角色
     * @return 如果当前用户具有指定角色，则返回 true；否则返回 false
     */
    private boolean hasRole(LoginUser user, Role[] allowed) {
        for (Role role : allowed) {
            // 如果当前用户具有指定角色，则返回 true
            if (role.name().equals(user.getRole())) {
                return true;
            }
        }
        return false;
    }

    /**
     * 向客户端写入错误信息。
     *
     * @param response 当前响应
     * @param status   状态码
     * @param message  错误信息
     * @throws Exception 可以抛出任何异常，由 Spring 框架统一处理
     */
    private void writeError(HttpServletResponse response, int status, String message) throws Exception {
        response.setStatus(status);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(objectMapper.writeValueAsString(ApiResponse.error(status, message)));
    }
}
