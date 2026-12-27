package com.grade.mapper;

import com.grade.entity.Student;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface StudentMapper {

    List<Student> selectList(@Param("keyword") String keyword, @Param("classId") Long classId);

    Student selectById(Long id);

    Student selectByUserId(Long userId);

    int insert(Student student);

    int update(Student student);

    int deleteById(Long id);

    long countByClassId(Long classId);

    long countAll();

    long countPublishedGrades(Long studentId);
}
