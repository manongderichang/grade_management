package com.grade.service.impl;

import com.grade.dto.TeacherForm;
import com.grade.entity.Teacher;
import com.grade.entity.User;
import com.grade.mapper.TeacherMapper;
import com.grade.mapper.UserMapper;
import com.grade.service.TeacherService;
import com.grade.utils.BusinessException;
import com.grade.utils.PasswordUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeacherServiceImpl implements TeacherService {

    private static final String DEFAULT_PASSWORD = "123456";

    private final UserMapper userMapper;
    private final TeacherMapper teacherMapper;

    @Override
    public List<Teacher> list(String keyword) {
        return teacherMapper.selectList(normalize(keyword));
    }

    /**
     * 创建教师。
     * 创建教师时会进行工号唯一性检查，并为教师生成默认密码。
     *
     * @param form 创建教师表单，包含工号、姓名、职称、学院、电话
     * @throws BusinessException 如果工号已存在
     */
    @Override
    @Transactional
    public void create(TeacherForm form) {
        String teacherNo = form.getTeacherNo().trim();
        if (userMapper.selectByUsername(teacherNo) != null) {
            throw new BusinessException("该工号已被使用");
        }

        User user = new User();
        user.setUsername(teacherNo);
        user.setPassword(PasswordUtils.hash(DEFAULT_PASSWORD));
        user.setRole("TEACHER");
        user.setRealName(form.getRealName().trim());
        user.setPhone(normalize(form.getPhone()));
        user.setStatus(form.getStatus());
        userMapper.insert(user);

        Teacher teacher = new Teacher();
        teacher.setUserId(user.getId());
        teacher.setTeacherNo(teacherNo);
        teacher.setTitle(form.getTitle().trim());
        teacher.setCollegeName(form.getCollegeName().trim());
        teacher.setPhone(normalize(form.getPhone()));
        teacherMapper.insert(teacher);
    }

    /**
     * 更新教师。
     * 更新教师时会进行工号唯一性检查，并为教师生成默认密码。
     *
     * @param id   更新的教师 id
     * @param form 更新教师表单，包含工号、姓名、职称、学院、电话
     * @throws BusinessException 如果工号已存在
     */
    @Override
    @Transactional
    public void update(Long id, TeacherForm form) {
        Teacher old = teacherMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("教师不存在");
        }
        String teacherNo = form.getTeacherNo().trim();
        User sameNameUser = userMapper.selectByUsername(teacherNo);
        if (sameNameUser != null && !sameNameUser.getId().equals(old.getUserId())) {
            throw new BusinessException("该工号已被使用");
        }

        User user = userMapper.selectById(old.getUserId());
        if (user == null) {
            throw new BusinessException("教师账号不存在");
        }
        user.setUsername(teacherNo);
        user.setRealName(form.getRealName().trim());
        user.setPhone(normalize(form.getPhone()));
        user.setStatus(form.getStatus());
        userMapper.updateBasic(user);

        Teacher teacher = new Teacher();
        teacher.setId(id);
        teacher.setTeacherNo(teacherNo);
        teacher.setTitle(form.getTitle().trim());
        teacher.setCollegeName(form.getCollegeName().trim());
        teacher.setPhone(normalize(form.getPhone()));
        teacherMapper.update(teacher);
    }

    /**
     * 删除教师。
     * 删除教师时会进行发布检查，并删除教师对应的成绩记录。
     *
     * @param id 删除的教师 id
     * @throws BusinessException 如果教师不存在、教师已发布成绩
     */
    @Override
    @Transactional
    public void delete(Long id) {
        Teacher teacher = teacherMapper.selectById(id);
        if (teacher == null) {
            throw new BusinessException("教师不存在");
        }
        if (teacherMapper.countOfferings(id) > 0) {
            throw new BusinessException("该教师仍有教学班，不能删除");
        }
        teacherMapper.deleteById(id);
        userMapper.deleteById(teacher.getUserId());
    }

    /**
     * 重置教师密码。
     * 重置教师密码时会进行教师检查，并为教师生成默认密码。
     *
     * @param id 重置密码的教师 id
     * @throws BusinessException 如果教师不存在
     */
    @Override
    public void resetPassword(Long id) {
        Teacher teacher = teacherMapper.selectById(id);
        if (teacher == null) {
            throw new BusinessException("教师不存在");
        }
        userMapper.updatePassword(teacher.getUserId(), PasswordUtils.hash(DEFAULT_PASSWORD));
    }

    private String normalize(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
