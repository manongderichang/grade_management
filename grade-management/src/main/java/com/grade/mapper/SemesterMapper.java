package com.grade.mapper;

import com.grade.entity.Semester;

import java.util.List;

public interface SemesterMapper {

    List<Semester> selectList();

    Semester selectById(Long id);

    Semester selectCurrent();

    int clearCurrent();

    int insert(Semester semester);

    int update(Semester semester);

    int deleteById(Long id);

    long countOfferings(Long semesterId);

    long countAll();
}
