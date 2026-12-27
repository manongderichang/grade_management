package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.dto.StudentForm;
import com.grade.entity.Student;
import com.grade.service.StudentService;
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
 * 学生管理控制器。
 * 仅管理员可访问，提供学生查询、新增、编辑、删除和重置密码接口。
 */
@RestController
@RequestMapping("/students")
@RequireRole(Role.ADMIN)
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @GetMapping
    public ApiResponse<List<Student>> list(@RequestParam(required = false) String keyword,
                                           @RequestParam(required = false) Long classId) {
        return ApiResponse.success(studentService.list(keyword, classId));
    }

    @PostMapping
    public ApiResponse<Void> create(@Valid @RequestBody StudentForm form) {
        studentService.create(form);
        return ApiResponse.success();
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id, @Valid @RequestBody StudentForm form) {
        studentService.update(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        studentService.delete(id);
        return ApiResponse.success();
    }

    @PostMapping("/{id}/reset-password")
    public ApiResponse<Void> resetPassword(@PathVariable Long id) {
        studentService.resetPassword(id);
        return ApiResponse.success();
    }
}
