package com.grade.service.impl;

import com.grade.dto.ClassForm;
import com.grade.dto.CourseForm;
import com.grade.dto.MajorForm;
import com.grade.dto.SemesterForm;
import com.grade.entity.ClassInfo;
import com.grade.entity.Course;
import com.grade.entity.Major;
import com.grade.entity.Semester;
import com.grade.mapper.ClassMapper;
import com.grade.mapper.CourseMapper;
import com.grade.mapper.MajorMapper;
import com.grade.mapper.SemesterMapper;
import com.grade.service.BaseDataService;
import com.grade.utils.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BaseDataServiceImpl implements BaseDataService {

    private final MajorMapper majorMapper;
    private final ClassMapper classMapper;
    private final SemesterMapper semesterMapper;
    private final CourseMapper courseMapper;

    @Override
    public List<Major> listMajors(String keyword) {
        return majorMapper.selectList(normalize(keyword));
    }

    @Override
    @Transactional
    public void createMajor(MajorForm form) {
        Major major = new Major();
        major.setMajorCode(form.getMajorCode().trim());
        major.setMajorName(form.getMajorName().trim());
        major.setCollegeName(form.getCollegeName().trim());
        major.setDurationYears(form.getDurationYears());
        majorMapper.insert(major);
    }

    @Override
    @Transactional
    public void updateMajor(Long id, MajorForm form) {
        Major old = majorMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("专业不存在");
        }
        old.setMajorCode(form.getMajorCode().trim());
        old.setMajorName(form.getMajorName().trim());
        old.setCollegeName(form.getCollegeName().trim());
        old.setDurationYears(form.getDurationYears());
        majorMapper.update(old);
    }

    @Override
    @Transactional
    public void deleteMajor(Long id) {
        if (majorMapper.selectById(id) == null) {
            throw new BusinessException("专业不存在");
        }
        if (majorMapper.countClasses(id) > 0) {
            throw new BusinessException("该专业下仍有班级，不能删除");
        }
        majorMapper.deleteById(id);
    }

    @Override
    public List<ClassInfo> listClasses(Long majorId) {
        return classMapper.selectList(majorId);
    }

    @Override
    @Transactional
    public void createClass(ClassForm form) {
        if (majorMapper.selectById(form.getMajorId()) == null) {
            throw new BusinessException("所属专业不存在");
        }
        ClassInfo classInfo = new ClassInfo();
        classInfo.setClassCode(form.getClassCode().trim());
        classInfo.setClassName(form.getClassName().trim());
        classInfo.setMajorId(form.getMajorId());
        classInfo.setGradeYear(form.getGradeYear());
        classInfo.setAdvisor(normalize(form.getAdvisor()));
        classMapper.insert(classInfo);
    }

    @Override
    @Transactional
    public void updateClass(Long id, ClassForm form) {
        ClassInfo old = classMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("班级不存在");
        }
        if (majorMapper.selectById(form.getMajorId()) == null) {
            throw new BusinessException("所属专业不存在");
        }
        old.setClassCode(form.getClassCode().trim());
        old.setClassName(form.getClassName().trim());
        old.setMajorId(form.getMajorId());
        old.setGradeYear(form.getGradeYear());
        old.setAdvisor(normalize(form.getAdvisor()));
        classMapper.update(old);
    }

    @Override
    @Transactional
    public void deleteClass(Long id) {
        if (classMapper.selectById(id) == null) {
            throw new BusinessException("班级不存在");
        }
        if (classMapper.countStudents(id) > 0) {
            throw new BusinessException("该班级下仍有学生，不能删除");
        }
        if (classMapper.countOfferings(id) > 0) {
            throw new BusinessException("该班级仍有教学班，不能删除");
        }
        classMapper.deleteById(id);
    }

    @Override
    public List<Semester> listSemesters() {
        return semesterMapper.selectList();
    }

    @Override
    @Transactional
    public void createSemester(SemesterForm form) {
        validateSemesterDates(form);
        if (Integer.valueOf(1).equals(form.getIsCurrent())) {
            semesterMapper.clearCurrent();
        }
        Semester semester = new Semester();
        fillSemester(semester, form);
        semesterMapper.insert(semester);
    }

    @Override
    @Transactional
    public void updateSemester(Long id, SemesterForm form) {
        Semester old = semesterMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("学期不存在");
        }
        validateSemesterDates(form);
        if (Integer.valueOf(1).equals(old.getIsCurrent()) && !Integer.valueOf(1).equals(form.getIsCurrent())) {
            throw new BusinessException("当前学期不能直接取消，请先将其他学期设为当前学期");
        }
        if (Integer.valueOf(1).equals(form.getIsCurrent())) {
            semesterMapper.clearCurrent();
        }
        fillSemester(old, form);
        semesterMapper.update(old);
    }

    @Override
    @Transactional
    public void deleteSemester(Long id) {
        Semester old = semesterMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("学期不存在");
        }
        if (Integer.valueOf(1).equals(old.getIsCurrent())) {
            throw new BusinessException("当前学期不能删除");
        }
        if (semesterMapper.countOfferings(id) > 0) {
            throw new BusinessException("该学期仍有教学班，不能删除");
        }
        semesterMapper.deleteById(id);
    }

    @Override
    public List<Course> listCourses(String keyword) {
        return courseMapper.selectList(normalize(keyword));
    }

    @Override
    @Transactional
    public void createCourse(CourseForm form) {
        Course course = new Course();
        fillCourse(course, form);
        courseMapper.insert(course);
    }

    @Override
    @Transactional
    public void updateCourse(Long id, CourseForm form) {
        Course old = courseMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("课程不存在");
        }
        fillCourse(old, form);
        courseMapper.update(old);
    }

    @Override
    @Transactional
    public void deleteCourse(Long id) {
        if (courseMapper.selectById(id) == null) {
            throw new BusinessException("课程不存在");
        }
        if (courseMapper.countOfferings(id) > 0) {
            throw new BusinessException("该课程仍有教学班，不能删除");
        }
        courseMapper.deleteById(id);
    }

    private void validateSemesterDates(SemesterForm form) {
        if (form.getStartDate().isAfter(form.getEndDate())) {
            throw new BusinessException("学期开始日期不能晚于结束日期");
        }
    }

    private void fillSemester(Semester semester, SemesterForm form) {
        semester.setSemesterCode(form.getSemesterCode().trim());
        semester.setSemesterName(form.getSemesterName().trim());
        semester.setStartDate(form.getStartDate());
        semester.setEndDate(form.getEndDate());
        semester.setIsCurrent(form.getIsCurrent());
    }

    private void fillCourse(Course course, CourseForm form) {
        course.setCourseCode(form.getCourseCode().trim());
        course.setCourseName(form.getCourseName().trim());
        course.setCredit(form.getCredit());
        course.setTotalHours(form.getTotalHours());
        course.setCourseType(form.getCourseType().trim());
        course.setCollegeName(form.getCollegeName().trim());
    }

    private String normalize(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
