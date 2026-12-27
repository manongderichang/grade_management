package com.grade.mapper;

import com.grade.entity.CourseOffering;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface OfferingMapper {

    List<CourseOffering> selectList(@Param("semesterId") Long semesterId,
                                    @Param("keyword") String keyword,
                                    @Param("teacherId") Long teacherId);

    CourseOffering selectById(Long id);

    int insert(CourseOffering offering);

    int update(CourseOffering offering);

    int deleteById(Long id);

    long countAll();

    long countByTeacher(Long teacherId);

    long countBySemester(Long semesterId);

    long countDistinctStudentsByTeacher(Long teacherId);

    long countByCourseClassSemester(@Param("courseId") Long courseId,
                                    @Param("classId") Long classId,
                                    @Param("semesterId") Long semesterId);
}
