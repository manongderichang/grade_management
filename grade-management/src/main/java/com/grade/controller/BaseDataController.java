package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.dto.ClassForm;
import com.grade.dto.CourseForm;
import com.grade.dto.MajorForm;
import com.grade.dto.SemesterForm;
import com.grade.entity.ClassInfo;
import com.grade.entity.Course;
import com.grade.entity.Major;
import com.grade.entity.Semester;
import com.grade.service.BaseDataService;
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
 * 教务基础数据控制器。
 * 提供专业、班级、学期、课程的查询与维护接口。
 * 查询对所有已登录用户开放，新增、修改、删除仅管理员可操作。
 */
@RestController
@RequestMapping
@RequiredArgsConstructor
public class BaseDataController {

    private final BaseDataService baseDataService;

    // ---------- 专业 ----------

    @GetMapping("/majors")
    public ApiResponse<List<Major>> listMajors(@RequestParam(required = false) String keyword) {
        return ApiResponse.success(baseDataService.listMajors(keyword));
    }

    @PostMapping("/majors")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> createMajor(@Valid @RequestBody MajorForm form) {
        baseDataService.createMajor(form);
        return ApiResponse.success();
    }

    @PutMapping("/majors/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> updateMajor(@PathVariable Long id, @Valid @RequestBody MajorForm form) {
        baseDataService.updateMajor(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/majors/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> deleteMajor(@PathVariable Long id) {
        baseDataService.deleteMajor(id);
        return ApiResponse.success();
    }

    // ---------- 班级 ----------

    @GetMapping("/classes")
    public ApiResponse<List<ClassInfo>> listClasses(@RequestParam(required = false) Long majorId) {
        return ApiResponse.success(baseDataService.listClasses(majorId));
    }

    @PostMapping("/classes")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> createClass(@Valid @RequestBody ClassForm form) {
        baseDataService.createClass(form);
        return ApiResponse.success();
    }

    @PutMapping("/classes/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> updateClass(@PathVariable Long id, @Valid @RequestBody ClassForm form) {
        baseDataService.updateClass(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/classes/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> deleteClass(@PathVariable Long id) {
        baseDataService.deleteClass(id);
        return ApiResponse.success();
    }

    // ---------- 学期 ----------

    @GetMapping("/semesters")
    public ApiResponse<List<Semester>> listSemesters() {
        return ApiResponse.success(baseDataService.listSemesters());
    }

    @PostMapping("/semesters")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> createSemester(@Valid @RequestBody SemesterForm form) {
        baseDataService.createSemester(form);
        return ApiResponse.success();
    }

    @PutMapping("/semesters/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> updateSemester(@PathVariable Long id, @Valid @RequestBody SemesterForm form) {
        baseDataService.updateSemester(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/semesters/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> deleteSemester(@PathVariable Long id) {
        baseDataService.deleteSemester(id);
        return ApiResponse.success();
    }

    // ---------- 课程 ----------

    @GetMapping("/courses")
    public ApiResponse<List<Course>> listCourses(@RequestParam(required = false) String keyword) {
        return ApiResponse.success(baseDataService.listCourses(keyword));
    }

    @PostMapping("/courses")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> createCourse(@Valid @RequestBody CourseForm form) {
        baseDataService.createCourse(form);
        return ApiResponse.success();
    }

    @PutMapping("/courses/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseForm form) {
        baseDataService.updateCourse(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/courses/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> deleteCourse(@PathVariable Long id) {
        baseDataService.deleteCourse(id);
        return ApiResponse.success();
    }
}
