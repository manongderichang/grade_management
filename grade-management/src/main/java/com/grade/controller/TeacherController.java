package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.dto.TeacherForm;
import com.grade.entity.Teacher;
import com.grade.service.TeacherService;
import com.grade.utils.RequireRole;
import com.grade.utils.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;
import java.util.List;

/**
 * 教师管理控制器。
 * 仅管理员可访问，提供教师查询、新增、编辑、删除和重置密码接口。
 */
@RestController
@RequestMapping("/teachers")
@RequireRole(Role.ADMIN)
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping
    public ApiResponse<List<Teacher>> list(@RequestParam(required = false) String keyword) {
        return ApiResponse.success(teacherService.list(keyword));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody TeacherForm form) {
        teacherService.create(form);
        return ApiResponse.success();
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id, @Valid @RequestBody TeacherForm form) {
        teacherService.update(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        teacherService.delete(id);
        return ApiResponse.success();
    }

    @PostMapping("/{id}/reset-password")
    public ApiResponse<Void> resetPassword(@PathVariable Long id) {
        teacherService.resetPassword(id);
        return ApiResponse.success();
    }
}
