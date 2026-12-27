package com.grade.mapper;

import com.grade.entity.Teacher;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface TeacherMapper {

    List<Teacher> selectList(@Param("keyword") String keyword);

    Teacher selectById(Long id);

    Teacher selectByUserId(Long userId);

    int insert(Teacher teacher);

    int update(Teacher teacher);

    int deleteById(Long id);

    long countAll();

    long countOfferings(Long teacherId);
}
