package com.grade.service;

import com.grade.dto.TeacherForm;
import com.grade.entity.Teacher;

import java.util.List;

public interface TeacherService {

    List<Teacher> list(String keyword);

    void create(TeacherForm form);

    void update(Long id, TeacherForm form);

    void delete(Long id);

    void resetPassword(Long id);
}
