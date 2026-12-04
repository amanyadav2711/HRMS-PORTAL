package org.example.client;

import org.example.dto.AttendanceSummaryDto;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import tools.jackson.databind.JsonNode;

@FeignClient(name = "hrmsattendanceservice")
public interface AttendanceClient {

    // Existing API
    @GetMapping("/v1/attendance/employee/{employeeId}")
    JsonNode getAttendanceByEmployeeId(

            @PathVariable("employeeId") Long employeeId
    );

    // New monthly attendance API
    @GetMapping("/v1/attendance/summary/{employeeId}")
    AttendanceSummaryDto getMonthlyAttendance(

            @PathVariable("employeeId") Long employeeId,

            @RequestParam("month") Integer month,

            @RequestParam("year") Integer year
    );
}