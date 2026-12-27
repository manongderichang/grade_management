package com.grade.service;

import com.grade.dto.LoginUser;

import java.util.Map;

public interface DashboardService {

    Map<String, Object> summary(LoginUser user);
}
