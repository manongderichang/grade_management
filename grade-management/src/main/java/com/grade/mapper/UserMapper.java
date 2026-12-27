package com.grade.mapper;

import com.grade.entity.User;
import org.apache.ibatis.annotations.Param;

public interface UserMapper {

    User selectById(Long id);

    User selectByUsername(String username);

    int insert(User user);

    int updateBasic(User user);

    int updatePassword(@Param("id") Long id, @Param("password") String password);

    int deleteById(Long id);
}
