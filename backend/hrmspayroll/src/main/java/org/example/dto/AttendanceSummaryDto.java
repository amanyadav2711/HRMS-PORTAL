package org.example.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceSummaryDto {

    private Long employeeId;

    private Integer month;

    private Integer year;

    private Integer presentDays;
}