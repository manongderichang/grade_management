package com.grade.service.impl;

import com.grade.dto.LoginUser;
import com.grade.dto.OfferingForm;
import com.grade.entity.CourseOffering;
import com.grade.mapper.GradeMapper;
import com.grade.mapper.OfferingMapper;
import com.grade.service.OfferingService;
import com.grade.utils.BusinessException;
import com.grade.utils.GradeCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OfferingServiceImpl implements OfferingService {

    private final OfferingMapper offeringMapper;
    private final GradeMapper gradeMapper;

    @Override
    public List<CourseOffering> list(Long semesterId, String keyword, LoginUser user) {
        Long teacherId = null;
        if ("TEACHER".equals(user.getRole())) {
            teacherId = user.getBizId();
        }
        List<CourseOffering> list = offeringMapper.selectList(semesterId, normalize(keyword), teacherId);
        for (CourseOffering offering : list) {
            applyStatus(offering);
        }
        return list;
    }

    @Override
    public CourseOffering get(Long id, LoginUser user) {
        CourseOffering offering = offeringMapper.selectById(id);
        if (offering == null) {
            throw new BusinessException("教学班不存在");
        }
        if ("TEACHER".equals(user.getRole()) && !offering.getTeacherId().equals(user.getBizId())) {
            throw new BusinessException("无权访问该教学班");
        }
        applyStatus(offering);
        return offering;
    }

    /**
     * 创建教学班。
     * 创建教学班时会进行教学班唯一性检查，并为教学班生成成绩记录。
     *
     * @param form 创建教学班表单，包含课程、班级、教师、学期、平时成绩比例、期末成绩比例
     * @return 创建的教学班 id
     * @throws BusinessException 如果教学班已存在
     */
    @Override
    @Transactional
    public Long create(OfferingForm form) {
        GradeCalculator.validateRatios(form.getUsualRatio(), form.getExamRatio());
        long duplicates = offeringMapper.countByCourseClassSemester(
                form.getCourseId(), form.getClassId(), form.getSemesterId());
        if (duplicates > 0) {
            throw new BusinessException("该班级在本学期已开设此课程");
        }

        CourseOffering offering = new CourseOffering();
        offering.setCourseId(form.getCourseId());
        offering.setTeacherId(form.getTeacherId());
        offering.setClassId(form.getClassId());
        offering.setSemesterId(form.getSemesterId());
        offering.setUsualRatio(form.getUsualRatio());
        offering.setExamRatio(form.getExamRatio());
        offeringMapper.insert(offering);

        // 开课时为该班级全部学生生成成绩记录，保证教学班与成绩表一致
        gradeMapper.enrollClassOffering(offering.getId(), form.getClassId());
        return offering.getId();
    }

    /**
     * 更新教学班。
     * 更新教学班时会进行教学班唯一性检查，并为教学班生成成绩记录。
     *
     * @param id   更新的教学班 id
     * @param form 更新教学班表单，包含课程、班级、教师、学期、平时成绩比例、期末成绩比例
     * @throws BusinessException 如果教学班不存在、教学班已发布成绩
     */
    @Override
    @Transactional
    public void update(Long id, OfferingForm form) {
        CourseOffering old = offeringMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("教学班不存在");
        }
        if (old.getPublishedCount() != null && old.getPublishedCount() > 0) {
            throw new BusinessException("成绩已发布的教学班不能修改，请先撤回发布");
        }
        GradeCalculator.validateRatios(form.getUsualRatio(), form.getExamRatio());

        boolean ratioChanged = !sameNumber(old.getUsualRatio(), form.getUsualRatio())
                || !sameNumber(old.getExamRatio(), form.getExamRatio());
        if (ratioChanged && gradeMapper.countScored(id) > 0) {
            throw new BusinessException("已有成绩录入，不能修改成绩比例");
        }

        old.setTeacherId(form.getTeacherId());
        old.setUsualRatio(form.getUsualRatio());
        old.setExamRatio(form.getExamRatio());
        offeringMapper.update(old);
    }

    /**
     * 删除教学班。
     * 删除教学班时会进行教学班发布检查，并删除教学班对应的成绩记录。
     *
     * @param id 删除的教学班 id
     * @throws BusinessException 如果教学班不存在、教学班已发布成绩
     */
    @Override
    @Transactional
    public void delete(Long id) {
        CourseOffering old = offeringMapper.selectById(id);
        if (old == null) {
            throw new BusinessException("教学班不存在");
        }
        if (old.getPublishedCount() != null && old.getPublishedCount() > 0) {
            throw new BusinessException("成绩已发布的教学班不能删除，请先撤回发布");
        }
        offeringMapper.deleteById(id);
    }

    /**
     * 应用教学班状态。
     * 根据教学班的总人数、已发布人数和已录入人数，计算教学班状态。
     *
     * @param offering 教学班
     */
    private void applyStatus(CourseOffering offering) {
        long total = offering.getTotalStudents() == null ? 0 : offering.getTotalStudents();
        long published = offering.getPublishedCount() == null ? 0 : offering.getPublishedCount();
        long graded = offering.getGradedCount() == null ? 0 : offering.getGradedCount();

        if (total == 0) {
            offering.setGradeStatus("EMPTY");
        } else if (published >= total) {
            offering.setGradeStatus("PUBLISHED");
        } else if (graded > 0) {
            offering.setGradeStatus("DRAFT");
        } else {
            offering.setGradeStatus("NOT_STARTED");
        }
    }

    /**
     * 判断两个 BigDecimal 是否相等。
     * 由于 BigDecimal 比较需要使用 compareTo 方法，因此封装一个比较方法。
     *
     * @param left  左操作数
     * @param right 右操作数
     * @return 如果两个 BigDecimal 相等则返回 true，否则返回 false
     */
    private boolean sameNumber(BigDecimal left, BigDecimal right) {
        return left != null && right != null && left.compareTo(right) == 0;
    }

    /**
     * 规范化字符串。
     * 如果字符串为空白字符串则返回 null，否则返回.trim()结果。
     *
     * @param value 待规范化的字符串
     * @return 规范化后的字符串，如果为 null 或空白字符串则返回 null
     */
    private String normalize(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
