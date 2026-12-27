package com.grade.service;

import com.grade.dto.LoginUser;
import com.grade.dto.OfferingForm;
import com.grade.entity.CourseOffering;

import java.util.List;

public interface OfferingService {

    List<CourseOffering> list(Long semesterId, String keyword, LoginUser user);

    CourseOffering get(Long id, LoginUser user);

    Long create(OfferingForm form);

    void update(Long id, OfferingForm form);

    void delete(Long id);
}
