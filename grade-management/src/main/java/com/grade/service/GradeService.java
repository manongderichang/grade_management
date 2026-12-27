package com.grade.service;

import com.grade.dto.GradeSaveRequest;
import com.grade.dto.LoginUser;

import java.util.Map;

public interface GradeService {

    Map<String, Object> getSheet(Long offeringId, LoginUser user);

    void saveDraft(Long offeringId, GradeSaveRequest request, LoginUser user);

    void publish(Long offeringId, LoginUser user);

    void unpublish(Long offeringId, LoginUser user);

    Map<String, Object> getMyGrades(LoginUser user, Long semesterId);
}
