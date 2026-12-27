package com.grade.service;

import com.grade.dto.LoginUser;

public interface AuthService {

    LoginUser login(String username, String password);
}
