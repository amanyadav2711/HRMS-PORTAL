package org.example.dto;

import lombok.*;
import org.example.enums.PayrollStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PayrollResponseDto {

    private Long id;

    private Long employeeId;

    private Integer salaryMonth;

    private Integer salaryYear;

    private BigDecimal basicSalary;

    private Integer totalWorkingDays;

    private Integer presentDays;

    private Integer absentDays;

    private BigDecimal allowances;

    private BigDecimal deductions;

    private BigDecimal absenceDeduction;

    private BigDecimal grossSalary;

    private BigDecimal netSalary;

    private PayrollStatus status;

    private LocalDateTime generatedAt;

    private LocalDateTime updatedAt;

    private LocalDateTime paidAt;
}