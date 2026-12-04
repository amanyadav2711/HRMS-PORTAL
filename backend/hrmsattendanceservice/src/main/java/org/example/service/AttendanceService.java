package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.AttendanceSummaryDto;
import org.example.entity.Attendance;
import org.example.entity.Employee;
import org.example.repository.AttendanceRepository;
import org.example.repository.EmployeeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;

    private final EmployeeRepository employeeRepository;

    // ----------------------------------------
    // EMPLOYEE CHECK-IN
    // ----------------------------------------

    public Attendance checkIn(Long employeeId) {

        Employee employee = employeeRepository
                .findById(employeeId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Employee not found"
                        )
                );

        LocalDate today = LocalDate.now();

        if (attendanceRepository
                .findByEmployee_IdAndAttendancedate(
                        employeeId, today
                ).isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Employee has already checked in today"
            );
        }

        Attendance attendance = new Attendance();

        attendance.setEmployee(employee);

        attendance.setAttendancedate(today);

        attendance.setInTime(LocalDateTime.now());

        attendance.setOutTime(null);

        attendance.setComment("Present");

        return attendanceRepository.save(attendance);
    }

    // ----------------------------------------
    // EMPLOYEE CHECK-OUT
    // ----------------------------------------

    public Attendance checkOut(Long employeeId) {

        Attendance attendance = attendanceRepository
                .findByEmployee_IdAndAttendancedate(
                        employeeId,
                        LocalDate.now()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Employee has not checked in today"
                        )
                );

        if (attendance.getOutTime() != null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Employee has already checked out"
            );
        }

        attendance.setOutTime(LocalDateTime.now());

        return attendanceRepository.save(attendance);
    }

    // ----------------------------------------
    // GET ALL ATTENDANCE
    // ----------------------------------------

    @Transactional(readOnly = true)
    public List<Attendance> getAllAttendance() {

        return attendanceRepository.findAll();
    }

    // ----------------------------------------
    // GET EMPLOYEE ATTENDANCE
    // ----------------------------------------

    @Transactional(readOnly = true)
    public List<Attendance> getAttendanceByEmployeeId(
            Long employeeId
    ) {

        return attendanceRepository
                .findByEmployee_Id(employeeId);
    }

    // ----------------------------------------
    // GET ATTENDANCE COUNT
    // ----------------------------------------

    @Transactional(readOnly = true)
    public long getAttendanceCount(Long employeeId) {

        return attendanceRepository
                .countByEmployee_Id(employeeId);
    }

    // ----------------------------------------
    // GET MONTHLY ATTENDANCE SUMMARY
    // NEW FUNCTIONALITY
    // ----------------------------------------

    @Transactional(readOnly = true)
    public AttendanceSummaryDto getMonthlyAttendance(
            Long employeeId,
            Integer month,
            Integer year
    ) {

        if (!employeeRepository.existsById(employeeId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee not found"
            );
        }

        if (month == null || month < 1 || month > 12
                || year == null || year < 2000
                || year > 2100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid month or year"
            );
        }

        YearMonth yearMonth = YearMonth.of(year, month);

        LocalDate startDate = yearMonth.atDay(1);

        LocalDate endDate = yearMonth.atEndOfMonth();

        long presentDays = attendanceRepository
                .countMonthlyPresentDays(
                        employeeId,
                        startDate,
                        endDate
                );

        return AttendanceSummaryDto.builder()

                .employeeId(employeeId)

                .month(month)

                .year(year)

                .presentDays(Math.toIntExact(presentDays))

                .build();
    }
}