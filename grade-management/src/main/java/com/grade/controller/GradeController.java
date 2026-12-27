package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.dto.GradeSaveRequest;
import com.grade.service.GradeService;
import com.grade.utils.RequireRole;
import com.grade.utils.Role;
import com.grade.utils.UserHolder;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;
import java.util.Map;

/**
 * 成绩控制器。
 * 提供教学班成绩单查询、草稿保存、成绩发布、撤回发布接口，
 * 以及学生个人已发布成绩查询接口。
 * 教学班成绩仅管理员和任课教师可操作，学生只能查看本人成绩。
 */
@RestController
@RequestMapping
@RequiredArgsConstructor
public class GradeController {

    private final GradeService gradeService;

    @GetMapping("/offerings/{offeringId}/grades")
    @RequireRole({Role.ADMIN, Role.TEACHER})
    public ApiResponse<Map<String, Object>> sheet(@PathVariable Long offeringId) {
        return ApiResponse.success(gradeService.getSheet(offeringId, UserHolder.get()));
    }

    @PutMapping("/offerings/{offeringId}/grades")
    @RequireRole({Role.ADMIN, Role.TEACHER})
    public ApiResponse<Void> saveDraft(@PathVariable Long offeringId,
                                       @Valid @RequestBody GradeSaveRequest request) {
        gradeService.saveDraft(offeringId, request, UserHolder.get());
        return ApiResponse.success();
    }

    @PostMapping("/offerings/{offeringId}/grades/publish")
    @RequireRole({Role.ADMIN, Role.TEACHER})
    public ApiResponse<Void> publish(@PathVariable Long offeringId) {
        gradeService.publish(offeringId, UserHolder.get());
        return ApiResponse.success();
    }

    @PostMapping("/offerings/{offeringId}/grades/unpublish")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> unpublish(@PathVariable Long offeringId) {
        gradeService.unpublish(offeringId, UserHolder.get());
        return ApiResponse.success();
    }

    @GetMapping("/my/grades")
    @RequireRole(Role.STUDENT)
    public ApiResponse<Map<String, Object>> myGrades(@RequestParam(required = false) Long semesterId) {
        return ApiResponse.success(gradeService.getMyGrades(UserHolder.get(), semesterId));
    }
}
