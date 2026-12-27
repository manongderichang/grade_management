package com.grade.service.impl;

import com.grade.dto.StudentForm;
import com.grade.entity.ClassInfo;
import com.grade.entity.Student;
import com.grade.entity.User;
import com.grade.mapper.ClassMapper;
import com.grade.mapper.GradeMapper;
import com.grade.mapper.StudentMapper;
import com.grade.mapper.UserMapper;
import com.grade.service.StudentService;
import com.grade.utils.BusinessException;
import com.grade.utils.PasswordUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService {

    private static final String DEFAULT_PASSWORD = "123456";

    private final UserMapper userMapper;
    private final StudentMapper studentMapper;
    private final ClassMapper classMapper;
    private final GradeMapper gradeMapper;

    @Override
    public List<Student> list(String keyword, Long classId) {
        return studentMapper.selectList(normalize(keyword), classId);
    }

    /**
     * 创建学生。
     * 创建学生时会进行学号唯一性检查，并为学生生成默认密码。
     *
     * @param form 创建学生表单，包含学号、姓名、性别、班级、电话
     * @throws BusinessException 如果学号已存在或班级不存在
     */
    @Override
    @Transactional
    public void create(StudentForm form) {
        String studentNo = form.getStudentNo().trim();
        if (userMapper.selectByUsername(studentNo) != null) {
            throw new BusinessException("该学号已被使用");
        }
        ClassInfo classInfo = classMapper.selectById(form.getClassId());
        if (classInfo == null) {
            throw new BusinessException("所选班级不存在");
        }

        User user = new User();
        user.setUsername(studentNo);
        user.setPassword(PasswordUtils.hash(DEFAULT_PASSWORD));
        user.setRole("STUDENT");
        user.setRealName(form.getRealName().trim());
        user.setPhone(normalize(form.getPhone()));
        user.setStatus(form.getStatus());
        userMapper.insert(user);

        Student student = new Student();
        student.setUserId(user.getId());
        student.setStudentNo(studentNo);
        student.setGender(form.getGender());
        student.setClassId(form.getClassId());
        student.setPhone(normalize(form.getPhone()));
        studentMapper.insert(student);

        // 新建学生后，自动加入当前学期本班级已开设教学班
        gradeMapper.enrollStudentCurrent(student.getId(), form.getClassId());
    }

    /**
     * 更新学生。
     * 更新学生时会进行学号唯一性检查，并为学生生成默认密码。
     *
     * @param id   更新的学生 id
     * @param form 更新学生表单，包含学号、姓名、性别、班级、电话
     * @throws BusinessException 如果学号已存在或班级不存在
     */
    @Override
    @Transactional
    public void update(Long id, StudentForm form) {
        Student old = studentMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("学生不存在");
        }
        String studentNo = form.getStudentNo().trim();
        User sameNameUser = userMapper.selectByUsername(studentNo);
        if (sameNameUser != null && !sameNameUser.getId().equals(old.getUserId())) {
            throw new BusinessException("该学号已被使用");
        }
        if (classMapper.selectById(form.getClassId()) == null) {
            throw new BusinessException("所选班级不存在");
        }

        User user = userMapper.selectById(old.getUserId());
        if (user == null) {
            throw new BusinessException("学生账号不存在");
        }
        user.setUsername(studentNo);
        user.setRealName(form.getRealName().trim());
        user.setPhone(normalize(form.getPhone()));
        user.setStatus(form.getStatus());
        userMapper.updateBasic(user);

        Student student = new Student();
        student.setId(id);
        student.setStudentNo(studentNo);
        student.setGender(form.getGender());
        student.setClassId(form.getClassId());
        student.setPhone(normalize(form.getPhone()));
        studentMapper.update(student);

        if (!old.getClassId().equals(form.getClassId())) {
            // 转班时只清理原班级未发布成绩，已发布成绩作为历史记录保留
            gradeMapper.deleteDraftForStudentOutsideClass(id, form.getClassId());
            gradeMapper.enrollStudentCurrent(id, form.getClassId());
        }
    }

    /**
     * 删除学生。
     * 删除学生时会进行发布检查，并删除学生对应的成绩记录。
     *
     * @param id 删除的学生 id
     * @throws BusinessException 如果学生不存在、学生已发布成绩
     */
    @Override
    @Transactional
    public void delete(Long id) {
        Student student = studentMapper.selectById(id);
        if (student == null) {
            throw new BusinessException("学生不存在");
        }
        if (studentMapper.countPublishedGrades(id) > 0) {
            throw new BusinessException("该学生已有已发布成绩，不能删除");
        }
        studentMapper.deleteById(id);
        userMapper.deleteById(student.getUserId());
    }

    /**
     * 重置学生密码。
     * 重置学生密码时会进行学生检查，并为学生生成默认密码。
     *
     * @param id 重置密码的学生 id
     * @throws BusinessException 如果学生不存在
     */
    @Override
    public void resetPassword(Long id) {
        Student student = studentMapper.selectById(id);
        if (student == null) {
            throw new BusinessException("学生不存在");
        }
        userMapper.updatePassword(student.getUserId(), PasswordUtils.hash(DEFAULT_PASSWORD));
    }

    private String normalize(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
