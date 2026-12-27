package com.grade.mapper;

import com.grade.entity.ClassInfo;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface ClassMapper {

    List<ClassInfo> selectList(@Param("majorId") Long majorId);

    ClassInfo selectById(Long id);

    int insert(ClassInfo classInfo);

    int update(ClassInfo classInfo);

    int deleteById(Long id);

    long countStudents(Long classId);

    long countOfferings(Long classId);

    long countAll();
}
