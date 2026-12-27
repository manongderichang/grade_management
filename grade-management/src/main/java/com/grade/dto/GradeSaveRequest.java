package com.grade.dto;

import lombok.Data;

import javax.validation.Valid;
import javax.validation.constraints.DecimalMax;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotEmpty;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

@Data
public class GradeSaveRequest {

    @NotEmpty(message = "成绩数据不能为空")
    @Valid
    private List<GradeItem> items;

    @Data
    public static class GradeItem {

        @NotNull(message = "成绩记录不能为空")
        private Long gradeId;

        @DecimalMin(value = "0", message = "平时成绩不能小于 0")
        @DecimalMax(value = "100", message = "平时成绩不能超过 100")
        private BigDecimal usualScore;

        @DecimalMin(value = "0", message = "期末成绩不能小于 0")
        @DecimalMax(value = "100", message = "期末成绩不能超过 100")
        private BigDecimal examScore;
    }
}
