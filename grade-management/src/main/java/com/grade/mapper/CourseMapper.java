package com.grade.mapper;

import com.grade.entity.Course;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface CourseMapper {

    List<Course> selectList(@Param("keyword") String keyword);

    Course selectById(Long id);

    int insert(Course course);

    int update(Course course);

    int deleteById(Long id);

    long countOfferings(Long courseId);

    long countAll();
}
