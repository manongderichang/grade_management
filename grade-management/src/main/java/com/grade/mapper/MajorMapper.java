package com.grade.mapper;

import com.grade.entity.Major;
import org.apache.ibatis.annotations.Param;

import java.util.List;

public interface MajorMapper {

    List<Major> selectList(@Param("keyword") String keyword);

    Major selectById(Long id);

    int insert(Major major);

    int update(Major major);

    int deleteById(Long id);

    long countClasses(Long majorId);

    long countAll();
}
