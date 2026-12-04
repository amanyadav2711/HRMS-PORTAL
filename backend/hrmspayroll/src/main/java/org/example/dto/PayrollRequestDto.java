package org.example.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PayrollRequestDto {

    @NotNull
    @Positive
    private Long employeeId;

    @NotNull
    @Min(1)
    @Max(12)
    private Integer salaryMonth;

    @NotNull
    @Min(2000)
    @Max(2100)
    private Integer salaryYear;

    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 11, fraction = 2)
    private BigDecimal basicSalary;

    @NotNull
    @Min(1)
    @Max(31)
    private Integer totalWorkingDays;

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 11, fraction = 2)
    private BigDecimal allowances;

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 11, fraction = 2)
    private BigDecimal deductions;
}