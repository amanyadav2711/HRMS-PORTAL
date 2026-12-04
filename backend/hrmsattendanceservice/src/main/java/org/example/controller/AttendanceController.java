package org.example.controller;

import lombok.RequiredArgsConstructor;

import org.example.dto.AttendanceSummaryDto;
import org.example.entity.Attendance;
import org.example.service.AttendanceService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    // ----------------------------------------
    // CHECK-IN
    // ----------------------------------------

    @PostMapping("/checkin/{employeeId}")
    public ResponseEntity<Attendance> checkIn(
            @PathVariable Long employeeId
    ) {

        return ResponseEntity.ok(
                attendanceService.checkIn(employeeId)
        );
    }

    // ----------------------------------------
    // CHECK-OUT
    // ----------------------------------------

    @PutMapping("/checkout/{employeeId}")
    public ResponseEntity<Attendance> checkOut(
            @PathVariable Long employeeId
    ) {

        return ResponseEntity.ok(
                attendanceService.checkOut(employeeId)
        );
    }

    // ----------------------------------------
    // GET ALL ATTENDANCE
    // ----------------------------------------

    @GetMapping("/all")
    public ResponseEntity<List<Attendance>>
    getAllAttendance() {

        return ResponseEntity.ok(
                attendanceService.getAllAttendance()
        );
    }

    // ----------------------------------------
    // GET EMPLOYEE ATTENDANCE
    // ----------------------------------------

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Attendance>>
    getAttendanceByEmployeeId(
            @PathVariable Long employeeId
    ) {

        return ResponseEntity.ok(
                attendanceService
                        .getAttendanceByEmployeeId(employeeId)
        );
    }

    // ----------------------------------------
    // GET ATTENDANCE COUNT
    // ----------------------------------------

    @GetMapping("/count/{employeeId}")
    public ResponseEntity<Long> getAttendanceCount(
            @PathVariable Long employeeId
    ) {

        return ResponseEntity.ok(
                attendanceService
                        .getAttendanceCount(employeeId)
        );
    }

    // ----------------------------------------
    // GET MONTHLY ATTENDANCE SUMMARY
    // NEW ENDPOINT
    // ----------------------------------------

    @GetMapping("/summary/{employeeId}")
    public ResponseEntity<AttendanceSummaryDto>
    getMonthlyAttendance(

            @PathVariable Long employeeId,

            @RequestParam Integer month,

            @RequestParam Integer year
    ) {

        return ResponseEntity.ok(
                attendanceService.getMonthlyAttendance(
                        employeeId,
                        month,
                        year
                )
        );
    }
}