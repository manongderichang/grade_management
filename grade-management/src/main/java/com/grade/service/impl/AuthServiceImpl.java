package com.grade.service.impl;

import com.grade.dto.LoginUser;
import com.grade.entity.Student;
import com.grade.entity.Teacher;
import com.grade.entity.User;
import com.grade.mapper.StudentMapper;
import com.grade.mapper.TeacherMapper;
import com.grade.mapper.UserMapper;
import com.grade.service.AuthService;
import com.grade.utils.BusinessException;
import com.grade.utils.PasswordUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserMapper userMapper;
    private final StudentMapper studentMapper;
    private final TeacherMapper teacherMapper;

    @Override
    public LoginUser login(String username, String password) {
        User user = userMapper.selectByUsername(username.trim());
        if (user == null || !PasswordUtils.matches(password, user.getPassword())) {
            throw new BusinessException("账号或密码错误");
        }
        if (!Integer.valueOf(1).equals(user.getStatus())) {
            throw new BusinessException("账号已停用，请联系管理员");
        }

        LoginUser loginUser = new LoginUser();
        loginUser.setUserId(user.getId());
        loginUser.setUsername(user.getUsername());
        loginUser.setRealName(user.getRealName());
        loginUser.setRole(user.getRole());

        if ("STUDENT".equals(user.getRole())) {
            Student student = studentMapper.selectByUserId(user.getId());
            if (student == null) {
                throw new BusinessException("学生档案不存在，请联系管理员");
            }
            loginUser.setBizId(student.getId());
            loginUser.setClassName(student.getClassName());
            loginUser.setMajorName(student.getMajorName());
        } else if ("TEACHER".equals(user.getRole())) {
            Teacher teacher = teacherMapper.selectByUserId(user.getId());
            if (teacher == null) {
                throw new BusinessException("教师档案不存在，请联系管理员");
            }
            loginUser.setBizId(teacher.getId());
        }
        return loginUser;
    }
}
