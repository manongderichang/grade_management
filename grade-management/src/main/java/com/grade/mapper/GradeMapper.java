package com.grade.mapper;

import com.grade.dto.GradeBucket;
import com.grade.dto.GradeStats;
import com.grade.entity.GradeSheetRow;
import com.grade.entity.MyGradeRow;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

public interface GradeMapper {

    List<GradeSheetRow> selectSheet(Long offeringId);

    int updateDraft(@Param("id") Long id,
                    @Param("usualScore") BigDecimal usualScore,
                    @Param("examScore") BigDecimal examScore,
                    @Param("totalScore") BigDecimal totalScore,
                    @Param("gradePoint") BigDecimal gradePoint,
                    @Param("letterGrade") String letterGrade,
                    @Param("updatedBy") Long updatedBy);

    int enrollClassOffering(@Param("offeringId") Long offeringId, @Param("classId") Long classId);

    int enrollStudentCurrent(@Param("studentId") Long studentId, @Param("classId") Long classId);

    int deleteDraftForStudentOutsideClass(@Param("studentId") Long studentId, @Param("classId") Long classId);

    long countIncomplete(Long offeringId);

    long countScored(Long offeringId);

    long countPublishedByOffering(Long offeringId);

    long countTotalByOffering(Long offeringId);

    int publishAll(@Param("offeringId") Long offeringId, @Param("updatedBy") Long updatedBy);

    int unpublishAll(@Param("offeringId") Long offeringId, @Param("updatedBy") Long updatedBy);

    List<MyGradeRow> selectMyGrades(@Param("studentId") Long studentId, @Param("semesterId") Long semesterId);

    GradeStats selectStats(@Param("teacherId") Long teacherId);

    List<GradeBucket> selectDistribution(@Param("teacherId") Long teacherId);
}
