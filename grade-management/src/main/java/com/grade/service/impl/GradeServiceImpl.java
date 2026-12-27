package com.grade.service.impl;

import com.grade.dto.GradeSaveRequest;
import com.grade.dto.LoginUser;
import com.grade.entity.CourseOffering;
import com.grade.entity.GradeSheetRow;
import com.grade.entity.MyGradeRow;
import com.grade.entity.Student;
import com.grade.mapper.GradeMapper;
import com.grade.mapper.StudentMapper;
import com.grade.service.GradeService;
import com.grade.service.OfferingService;
import com.grade.utils.BusinessException;
import com.grade.utils.GradeCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GradeServiceImpl implements GradeService {

    private final OfferingService offeringService;
    private final GradeMapper gradeMapper;
    private final StudentMapper studentMapper;

    @Override
    public Map<String, Object> getSheet(Long offeringId, LoginUser user) {
        CourseOffering offering = offeringService.get(offeringId, user);
        List<GradeSheetRow> grades = gradeMapper.selectSheet(offeringId);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("offering", offering);
        result.put("grades", grades);
        return result;
    }

    /**
     * 保存成绩草稿。
     * 只允许保存未发布的成绩，且不允许保存已发布的成绩。
     * 成绩保存时会进行分数合法性检查，并计算总分、绩点和等级。
     *
     * @param offeringId 教学班 id
     * @param request    成绩保存请求，包含成绩列表
     * @param user       当前登录用户
     * @throws BusinessException 如果教学班不存在、成绩记录不存在或不属于当前教学班、成绩已发布
     */
    @Override
    @Transactional
    public void saveDraft(Long offeringId, GradeSaveRequest request, LoginUser user) {
        CourseOffering offering = offeringService.get(offeringId, user);
        List<GradeSheetRow> rows = gradeMapper.selectSheet(offeringId);
        Map<Long, GradeSheetRow> rowMap = new HashMap<>();
        for (GradeSheetRow row : rows) {
            if ("PUBLISHED".equals(row.getStatus())) {
                throw new BusinessException("成绩已发布，请先撤回发布后再修改");
            }
            rowMap.put(row.getId(), row);
        }
        if (rows.isEmpty()) {
            throw new BusinessException("该教学班暂无学生，无法录入成绩");
        }

        for (GradeSaveRequest.GradeItem item : request.getItems()) {
            GradeSheetRow row = rowMap.get(item.getGradeId());
            if (row == null) {
                throw new BusinessException("成绩记录不存在或不属于当前教学班");
            }
            GradeCalculator.validateScore(item.getUsualScore(), "平时成绩");
            GradeCalculator.validateScore(item.getExamScore(), "期末成绩");

            GradeCalculator.GradeResult calculated = GradeCalculator.calculate(
                    item.getUsualScore(), item.getExamScore(),
                    offering.getUsualRatio(), offering.getExamRatio());
            BigDecimal total = calculated == null ? null : calculated.getTotalScore();
            BigDecimal gradePoint = calculated == null ? null : calculated.getGradePoint();
            String letter = calculated == null ? null : calculated.getLetterGrade();

            int affected = gradeMapper.updateDraft(row.getId(), item.getUsualScore(), item.getExamScore(),
                    total, gradePoint, letter, user.getUserId());
            if (affected != 1) {
                throw new BusinessException("成绩已被其他操作修改，请刷新后重试");
            }
        }
    }

    /**
     * 发布成绩。
     * 只允许发布未发布过的学生的成绩，且不允许发布已发布过的学生的成绩。
     * 发布时会进行成绩完整性检查，确保所有学生都有成绩记录。
     *
     * @param offeringId 教学班 id
     * @param user       当前登录用户
     * @throws BusinessException 如果教学班不存在、成绩记录不存在或不属于当前教学班、成绩已发布
     */
    @Override
    @Transactional
    public void publish(Long offeringId, LoginUser user) {
        offeringService.get(offeringId, user);
        long total = gradeMapper.countTotalByOffering(offeringId);
        if (total == 0) {
            throw new BusinessException("该教学班暂无学生，无法发布成绩");
        }
        long published = gradeMapper.countPublishedByOffering(offeringId);
        if (published >= total) {
            throw new BusinessException("成绩已发布，无需重复发布");
        }
        if (published > 0) {
            throw new BusinessException("该教学班存在部分已发布成绩，请先全部撤回后再重新发布");
        }
        long incomplete = gradeMapper.countIncomplete(offeringId);
        if (incomplete > 0) {
            throw new BusinessException("还有 " + incomplete + " 名学生的成绩未录入完整，不能发布");
        }
        gradeMapper.publishAll(offeringId, user.getUserId());
    }

    /**
     * 撤回发布。
     * 只允许撤回已发布过的学生的成绩，且不允许撤回未发布过的学生的成绩。
     *
     * @param offeringId 教学班 id
     * @param user       当前登录用户
     * @throws BusinessException 如果教学班不存在、成绩记录不存在或不属于当前教学班、成绩未发布
     */
    @Override
    @Transactional
    public void unpublish(Long offeringId, LoginUser user) {
        offeringService.get(offeringId, user);
        if (gradeMapper.countPublishedByOffering(offeringId) == 0) {
            throw new BusinessException("成绩尚未发布");
        }
        gradeMapper.unpublishAll(offeringId, user.getUserId());
    }

    /**
     * 获取个人成绩。
     * 只允许学生查看本人成绩，且只允许查看已发布过的学生的成绩。
     *
     * @param user       当前登录用户
     * @param semesterId 学期 id
     * @return 个人成绩列表，包含课程、教学班、平时成绩、期末成绩、总分、绩点、等级
     * @throws BusinessException 如果用户角色不是学生、学生档案不存在
     */
    @Override
    public Map<String, Object> getMyGrades(LoginUser user, Long semesterId) {
        if (!"STUDENT".equals(user.getRole())) {
            throw new BusinessException("仅学生可以查看个人成绩");
        }
        Student student = studentMapper.selectByUserId(user.getUserId());
        if (student == null) {
            throw new BusinessException("学生档案不存在");
        }
        List<MyGradeRow> grades = gradeMapper.selectMyGrades(student.getId(), semesterId);

        BigDecimal totalCredits = BigDecimal.ZERO;
        BigDecimal passedCredits = BigDecimal.ZERO;
        BigDecimal weightedScore = BigDecimal.ZERO;
        BigDecimal weightedPoint = BigDecimal.ZERO;
        int passedCount = 0;

        for (MyGradeRow row : grades) {
            BigDecimal credit = row.getCredit() == null ? BigDecimal.ZERO : row.getCredit();
            totalCredits = totalCredits.add(credit);
            if (row.getTotalScore() != null && row.getGradePoint() != null) {
                weightedScore = weightedScore.add(row.getTotalScore().multiply(credit));
                weightedPoint = weightedPoint.add(row.getGradePoint().multiply(credit));
                if (row.getTotalScore().compareTo(new BigDecimal("60")) >= 0) {
                    passedCredits = passedCredits.add(credit);
                    passedCount++;
                }
            }
        }

        BigDecimal averageScore = totalCredits.compareTo(BigDecimal.ZERO) > 0
                ? weightedScore.divide(totalCredits, 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2);
        BigDecimal gpa = totalCredits.compareTo(BigDecimal.ZERO) > 0
                ? weightedPoint.divide(totalCredits, 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("gpa", gpa);
        summary.put("averageScore", averageScore);
        summary.put("totalCredits", totalCredits.setScale(1, RoundingMode.HALF_UP));
        summary.put("passedCredits", passedCredits.setScale(1, RoundingMode.HALF_UP));
        summary.put("courseCount", grades.size());
        summary.put("passedCount", passedCount);
        summary.put("failedCount", grades.size() - passedCount);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("summary", summary);
        result.put("grades", grades);
        return result;
    }
}
