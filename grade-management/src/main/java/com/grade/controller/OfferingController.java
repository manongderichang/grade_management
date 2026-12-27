package com.grade.controller;

import com.grade.dto.ApiResponse;
import com.grade.dto.OfferingForm;
import com.grade.entity.CourseOffering;
import com.grade.service.OfferingService;
import com.grade.utils.RequireRole;
import com.grade.utils.Role;
import com.grade.utils.UserHolder;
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
 * 教学班控制器。
 * 提供教学班的查询、新增、修改和删除接口。
 * 管理员可管理全部教学班，教师只能查看自己负责的教学班。
 */
@RestController
@RequestMapping("/offerings")
@RequireRole({Role.ADMIN, Role.TEACHER})
@RequiredArgsConstructor
public class OfferingController {

    private final OfferingService offeringService;

    @GetMapping
    public ApiResponse<List<CourseOffering>> list(@RequestParam(required = false) Long semesterId,
                                                  @RequestParam(required = false) String keyword) {
        return ApiResponse.success(offeringService.list(semesterId, keyword, UserHolder.get()));
    }

    @GetMapping("/{id}")
    public ApiResponse<CourseOffering> get(@PathVariable Long id) {
        return ApiResponse.success(offeringService.get(id, UserHolder.get()));
    }

    @PostMapping
    @RequireRole(Role.ADMIN)
    public ApiResponse<Long> create(@Valid @RequestBody OfferingForm form) {
        return ApiResponse.success(offeringService.create(form));
    }

    @PutMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> update(@PathVariable Long id, @Valid @RequestBody OfferingForm form) {
        offeringService.update(id, form);
        return ApiResponse.success();
    }

    @DeleteMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public ApiResponse<Void> delete(@PathVariable Long id) {
        offeringService.delete(id);
        return ApiResponse.success();
    }
}
