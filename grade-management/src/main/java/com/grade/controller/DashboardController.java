package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.service.DashboardService;
import com.grade.utils.RequireRole;
import com.grade.utils.Role;
import com.grade.utils.UserHolder;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * 工作台控制器。
 * 为管理员和教师提供首页概览数据。
 * 管理员查看全局统计，教师只查看本人负责的教学班数据。
 */
@RestController
@RequestMapping("/dashboard")
@RequireRole({Role.ADMIN, Role.TEACHER})
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ApiResponse<Map<String, Object>> summary() {
        return ApiResponse.success(dashboardService.summary(UserHolder.get()));
    }
}
