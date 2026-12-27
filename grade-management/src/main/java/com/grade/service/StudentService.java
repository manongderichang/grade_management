package com.grade.service;

import com.grade.dto.StudentForm;
import com.grade.entity.Student;

import java.util.List;

public interface StudentService {

    List<Student> list(String keyword, Long classId);

    void create(StudentForm form);

    void update(Long id, StudentForm form);

    void delete(Long id);

    void resetPassword(Long id);
}
