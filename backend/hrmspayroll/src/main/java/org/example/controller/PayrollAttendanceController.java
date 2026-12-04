package org.example.controller;

import lombok.RequiredArgsConstructor;

import org.example.service.AttendanceIntegrationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/v1/payroll/attendance")
@RequiredArgsConstructor
public class PayrollAttendanceController {

    private final AttendanceIntegrationService
            attendanceIntegrationService;

    @GetMapping("/{employeeId}")
    public ResponseEntity<JsonNode> getEmployeeAttendance(
            @PathVariable Long employeeId
    ) {

        return ResponseEntity.ok(
                attendanceIntegrationService
                        .getEmployeeAttendance(employeeId)
        );
    }
}