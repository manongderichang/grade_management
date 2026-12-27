package com.grade.service.impl;

import com.grade.dto.GradeBucket;
import com.grade.dto.GradeStats;
import com.grade.dto.LoginUser;
import com.grade.entity.CourseOffering;
import com.grade.entity.Semester;
import com.grade.mapper.ClassMapper;
import com.grade.mapper.CourseMapper;
import com.grade.mapper.GradeMapper;
import com.grade.mapper.MajorMapper;
import com.grade.mapper.OfferingMapper;
import com.grade.mapper.SemesterMapper;
import com.grade.mapper.StudentMapper;
import com.grade.mapper.TeacherMapper;
import com.grade.service.DashboardService;
import com.grade.service.OfferingService;
import com.grade.utils.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 工作台服务实现
 */
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final StudentMapper studentMapper;
    private final TeacherMapper teacherMapper;
    private final MajorMapper majorMapper;
    private final ClassMapper classMapper;
    private final CourseMapper courseMapper;
    private final OfferingMapper offeringMapper;
    private final SemesterMapper semesterMapper;
    private final GradeMapper gradeMapper;
    private final OfferingService offeringService;

    /**
     * 获取当前登录用户可见的工作台概览数据。
     * 管理员统计全局数据，教师只统计本人负责的教学班；其他角色无权访问。
     *
     * @param user 当前登录用户，包含角色及教师/学生业务 id
     * @return 工作台概览数据，包含角色、数量统计、当前学期、成绩统计与分布、当前学期教学班列表
     * @throws BusinessException 当前用户既不是管理员也不是教师时抛出
     */
    @Override
    public Map<String, Object> summary(LoginUser user) {
        boolean admin = "ADMIN".equals(user.getRole());
        if (!admin && !"TEACHER".equals(user.getRole())) {
            throw new BusinessException("当前角色无权查看工作台");
        }
        Long teacherId = admin ? null : user.getBizId();

        Semester current = semesterMapper.selectCurrent();
        List<CourseOffering> currentOfferings = new ArrayList<>();
        if (current != null) {
            currentOfferings = offeringService.list(current.getId(), null, user);
        }

        Map<String, Object> counts = new LinkedHashMap<>();
        long offeringCount = admin ? offeringMapper.countAll() : offeringMapper.countByTeacher(teacherId);
        counts.put("offeringCount", offeringCount);
        if (admin) {
            counts.put("studentCount", studentMapper.countAll());
            counts.put("teacherCount", teacherMapper.countAll());
        } else {
            counts.put("studentCount", offeringMapper.countDistinctStudentsByTeacher(teacherId));
        }
        counts.put("currentOfferingCount", currentOfferings.size());
        if (admin) {
            counts.put("majorCount", majorMapper.countAll());
            counts.put("classCount", classMapper.countAll());
            counts.put("courseCount", courseMapper.countAll());
        }

        GradeStats stats = gradeMapper.selectStats(teacherId);
        long publishedCount = stats == null || stats.getPublishedCount() == null ? 0 : stats.getPublishedCount();
        long passCount = stats == null || stats.getPassCount() == null ? 0 : stats.getPassCount();
        BigDecimal avgScore = stats == null || stats.getAvgScore() == null ? BigDecimal.ZERO : stats.getAvgScore();
        BigDecimal passRate = publishedCount == 0
                ? BigDecimal.ZERO.setScale(1)
                : BigDecimal.valueOf(passCount).multiply(new BigDecimal("100"))
                .divide(BigDecimal.valueOf(publishedCount), 1, RoundingMode.HALF_UP);

        Map<String, Object> distributionCounts = new HashMap<>();
        List<GradeBucket> buckets = gradeMapper.selectDistribution(teacherId);
        for (GradeBucket bucket : buckets) {
            distributionCounts.put(bucket.getLabel(), bucket.getCount());
        }
        List<Map<String, Object>> distribution = new ArrayList<>();
        for (String label : Arrays.asList("90-100", "80-89", "70-79", "60-69", "0-59")) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("label", label);
            item.put("count", distributionCounts.containsKey(label) ? distributionCounts.get(label) : 0L);
            distribution.add(item);
        }

        Map<String, Object> gradeStats = new LinkedHashMap<>();
        gradeStats.put("publishedCount", publishedCount);
        gradeStats.put("passCount", passCount);
        gradeStats.put("avgScore", avgScore);
        gradeStats.put("passRate", passRate);
        gradeStats.put("distribution", distribution);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("role", user.getRole());
        result.put("counts", counts);
        result.put("currentSemester", current);
        result.put("gradeStats", gradeStats);
        result.put("currentOfferings", currentOfferings.size() > 5 ? currentOfferings.subList(0, 5) : currentOfferings);
        return result;
    }
}
