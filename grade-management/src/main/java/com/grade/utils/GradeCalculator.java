package com.grade.utils;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * 成绩计算规则：总评 = 平时成绩 × 平时比例 + 期末成绩 × 期末比例。
 * 绩点采用 4.0 制，等级为 A/B/C/D/F。
 */
public final class GradeCalculator {

    private static final BigDecimal HUNDRED = new BigDecimal("100");

    private GradeCalculator() {
    }

    public static GradeResult calculate(BigDecimal usualScore, BigDecimal examScore,
                                        BigDecimal usualRatio, BigDecimal examRatio) {
        if (usualScore == null || examScore == null) {
            return null;
        }
        BigDecimal total = usualScore.multiply(usualRatio)
                .add(examScore.multiply(examRatio))
                .divide(HUNDRED, 1, RoundingMode.HALF_UP);
        return new GradeResult(total, gradePoint(total), letterGrade(total));
    }

    public static BigDecimal gradePoint(BigDecimal score) {
        if (score == null) {
            return null;
        }
        double value = score.doubleValue();
        if (value >= 90) {
            return new BigDecimal("4.0");
        }
        if (value >= 85) {
            return new BigDecimal("3.7");
        }
        if (value >= 82) {
            return new BigDecimal("3.3");
        }
        if (value >= 78) {
            return new BigDecimal("3.0");
        }
        if (value >= 75) {
            return new BigDecimal("2.7");
        }
        if (value >= 72) {
            return new BigDecimal("2.3");
        }
        if (value >= 68) {
            return new BigDecimal("2.0");
        }
        if (value >= 64) {
            return new BigDecimal("1.5");
        }
        if (value >= 60) {
            return new BigDecimal("1.0");
        }
        return BigDecimal.ZERO;
    }

    public static String letterGrade(BigDecimal score) {
        if (score == null) {
            return null;
        }
        double value = score.doubleValue();
        if (value >= 90) {
            return "A";
        }
        if (value >= 80) {
            return "B";
        }
        if (value >= 70) {
            return "C";
        }
        if (value >= 60) {
            return "D";
        }
        return "F";
    }

    public static void validateScore(BigDecimal score, String label) {
        if (score != null && (score.compareTo(BigDecimal.ZERO) < 0 || score.compareTo(HUNDRED) > 0)) {
            throw new BusinessException(label + "必须在 0 到 100 之间");
        }
    }

    public static void validateRatios(BigDecimal usualRatio, BigDecimal examRatio) {
        if (usualRatio == null || examRatio == null) {
            throw new BusinessException("平时比例和期末比例不能为空");
        }
        if (usualRatio.compareTo(BigDecimal.ZERO) <= 0 || examRatio.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("成绩比例必须大于 0");
        }
        if (usualRatio.compareTo(HUNDRED) > 0 || examRatio.compareTo(HUNDRED) > 0) {
            throw new BusinessException("成绩比例不能超过 100");
        }
        if (usualRatio.add(examRatio).compareTo(HUNDRED) != 0) {
            throw new BusinessException("平时比例与期末比例之和必须为 100");
        }
    }

    @Data
    @AllArgsConstructor
    public static class GradeResult {
        private BigDecimal totalScore;
        private BigDecimal gradePoint;
        private String letterGrade;
    }
}
