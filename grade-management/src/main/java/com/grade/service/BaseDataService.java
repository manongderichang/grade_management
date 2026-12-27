package com.grade.service;

import com.grade.dto.ClassForm;
import com.grade.dto.CourseForm;
import com.grade.dto.MajorForm;
import com.grade.dto.SemesterForm;
import com.grade.entity.ClassInfo;
import com.grade.entity.Course;
import com.grade.entity.Major;
import com.grade.entity.Semester;

import java.util.List;

public interface BaseDataService {

    List<Major> listMajors(String keyword);

    void createMajor(MajorForm form);

    void updateMajor(Long id, MajorForm form);

    void deleteMajor(Long id);

    List<ClassInfo> listClasses(Long majorId);

    void createClass(ClassForm form);

    void updateClass(Long id, ClassForm form);

    void deleteClass(Long id);

    List<Semester> listSemesters();

    void createSemester(SemesterForm form);

    void updateSemester(Long id, SemesterForm form);

    void deleteSemester(Long id);

    List<Course> listCourses(String keyword);

    void createCourse(CourseForm form);

    void updateCourse(Long id, CourseForm form);

    void deleteCourse(Long id);
}
