package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.AttendanceSummaryDto;
import org.example.dto.PayrollRequestDto;
import org.example.dto.PayrollResponseDto;

import org.example.entity.Payroll;
import org.example.enums.PayrollStatus;
import org.example.repository.PayrollRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class PayrollService {

    private final PayrollRepository payrollRepository;

    // Attendance communication through Feign
    private final AttendanceIntegrationService
            attendanceIntegrationService;

    // ----------------------------------------
    // GENERATE PAYROLL
    // ----------------------------------------

    public PayrollResponseDto generatePayroll(
            PayrollRequestDto request
    ) {

        boolean exists = payrollRepository
                .existsByEmployeeIdAndSalaryMonthAndSalaryYear(
                        request.getEmployeeId(),
                        request.getSalaryMonth(),
                        request.getSalaryYear()
                );

        if (exists) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payroll already exists for this employee and month"
            );
        }

        Payroll payroll = new Payroll();

        payroll.setStatus(PayrollStatus.PENDING);

        calculatePayroll(payroll, request);

        Payroll savedPayroll =
                payrollRepository.saveAndFlush(payroll);

        return convertToResponse(savedPayroll);
    }

    // ----------------------------------------
    // GET PAYROLL BY ID
    // ----------------------------------------

    @Transactional(readOnly = true)
    public PayrollResponseDto getPayrollById(Long id) {

        return convertToResponse(findPayroll(id));
    }

    // ----------------------------------------
    // GET ALL PAYROLLS
    // ----------------------------------------

    @Transactional(readOnly = true)
    public List<PayrollResponseDto> getAllPayrolls() {

        return payrollRepository.findAll()

                .stream()

                .map(this::convertToResponse)

                .toList();
    }

    // ----------------------------------------
    // GET EMPLOYEE PAYROLL HISTORY
    // ----------------------------------------

    @Transactional(readOnly = true)
    public List<PayrollResponseDto> getPayrollByEmployeeId(
            Long employeeId
    ) {

        return payrollRepository
                .findByEmployeeId(employeeId)

                .stream()

                .map(this::convertToResponse)

                .toList();
    }

    // ----------------------------------------
    // GET MONTHLY PAYROLL
    // ----------------------------------------

    @Transactional(readOnly = true)
    public List<PayrollResponseDto> getMonthlyPayroll(
            Integer month,
            Integer year
    ) {

        return payrollRepository
                .findBySalaryMonthAndSalaryYear(month, year)

                .stream()

                .map(this::convertToResponse)

                .toList();
    }

    // ----------------------------------------
    // GET PAYROLL BY STATUS
    // ----------------------------------------

    @Transactional(readOnly = true)
    public List<PayrollResponseDto> getPayrollByStatus(
            PayrollStatus status
    ) {

        return payrollRepository.findByStatus(status)

                .stream()

                .map(this::convertToResponse)

                .toList();
    }

    // ----------------------------------------
    // UPDATE PAYROLL
    // ----------------------------------------

    public PayrollResponseDto updatePayroll(
            Long id,
            PayrollRequestDto request
    ) {

        Payroll payroll = findPayroll(id);

        ensurePending(payroll);

        boolean duplicate = payrollRepository
                .existsByEmployeeIdAndSalaryMonthAndSalaryYearAndIdNot(
                        request.getEmployeeId(),
                        request.getSalaryMonth(),
                        request.getSalaryYear(),
                        id
                );

        if (duplicate) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another payroll already exists for this employee and month"
            );
        }

        // Fetch latest attendance and recalculate
        calculatePayroll(payroll, request);

        Payroll updatedPayroll =
                payrollRepository.saveAndFlush(payroll);

        return convertToResponse(updatedPayroll);
    }

    // ----------------------------------------
    // MARK PAYROLL AS PAID
    // ----------------------------------------

    public PayrollResponseDto markAsPaid(Long id) {

        Payroll payroll = findPayroll(id);

        if (payroll.getStatus() == PayrollStatus.PAID) {

            return convertToResponse(payroll);
        }

        payroll.setStatus(PayrollStatus.PAID);

        payroll.setPaidAt(LocalDateTime.now());

        Payroll updatedPayroll =
                payrollRepository.saveAndFlush(payroll);

        return convertToResponse(updatedPayroll);
    }

    // ----------------------------------------
    // DELETE PAYROLL
    // ----------------------------------------

    public void deletePayroll(Long id) {

        Payroll payroll = findPayroll(id);

        ensurePending(payroll);

        payrollRepository.delete(payroll);
    }

    // ----------------------------------------
    // FIND PAYROLL
    // ----------------------------------------

    private Payroll findPayroll(Long id) {

        return payrollRepository.findById(id)

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Payroll not found with ID: " + id
                        )
                );
    }

    // ----------------------------------------
    // PREVENT CHANGES TO PAID PAYROLL
    // ----------------------------------------

    private void ensurePending(Payroll payroll) {

        if (payroll.getStatus() == PayrollStatus.PAID) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Paid payroll cannot be modified or deleted"
            );
        }
    }

    // ----------------------------------------
    // AUTOMATIC SALARY CALCULATION
    // ----------------------------------------

    private void calculatePayroll(
            Payroll payroll,
            PayrollRequestDto request
    ) {

        YearMonth salaryPeriod = YearMonth.of(

                request.getSalaryYear(),

                request.getSalaryMonth()
        );

        if (salaryPeriod.isAfter(YearMonth.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot generate payroll for a future month"
            );
        }

        if (request.getTotalWorkingDays()
                > salaryPeriod.lengthOfMonth()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Working days cannot exceed days in the month"
            );
        }

        // ----------------------------------------
        // FETCH ATTENDANCE FROM ANOTHER MICROSERVICE
        // ----------------------------------------

        AttendanceSummaryDto attendance =
                attendanceIntegrationService
                        .getMonthlyAttendance(

                                request.getEmployeeId(),

                                request.getSalaryMonth(),

                                request.getSalaryYear()
                        );

        // Validate the remote API response
        if (attendance == null

                || attendance.getPresentDays() == null

                || !Objects.equals(
                attendance.getEmployeeId(),
                request.getEmployeeId()
        )

                || !Objects.equals(
                attendance.getMonth(),
                request.getSalaryMonth()
        )

                || !Objects.equals(
                attendance.getYear(),
                request.getSalaryYear()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Invalid attendance summary received"
            );
        }

        int presentDays = attendance.getPresentDays();

        int totalWorkingDays =
                request.getTotalWorkingDays();

        if (presentDays < 0
                || presentDays > totalWorkingDays) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Attendance does not match total working days"
            );
        }

        int absentDays = totalWorkingDays - presentDays;

        // ----------------------------------------
        // CALCULATE ABSENCE DEDUCTION
        // ----------------------------------------

        BigDecimal absenceDeduction =

                request.getBasicSalary()

                        .multiply(
                                BigDecimal.valueOf(absentDays)
                        )

                        .divide(

                                BigDecimal.valueOf(
                                        totalWorkingDays
                                ),

                                2,

                                RoundingMode.HALF_UP
                        );

        // ----------------------------------------
        // CALCULATE GROSS SALARY
        // ----------------------------------------

        BigDecimal grossSalary =

                request.getBasicSalary()

                        .add(request.getAllowances())

                        .setScale(2, RoundingMode.HALF_UP);

        // ----------------------------------------
        // CALCULATE NET SALARY
        // ----------------------------------------

        BigDecimal netSalary = grossSalary

                .subtract(absenceDeduction)

                .subtract(request.getDeductions())

                .setScale(2, RoundingMode.HALF_UP);

        if (netSalary.signum() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Deductions cannot exceed gross salary"
            );
        }

        // ----------------------------------------
        // SET PAYROLL ENTITY DATA
        // ----------------------------------------

        payroll.setEmployeeId(
                request.getEmployeeId()
        );

        payroll.setSalaryMonth(
                request.getSalaryMonth()
        );

        payroll.setSalaryYear(
                request.getSalaryYear()
        );

        payroll.setBasicSalary(
                request.getBasicSalary()
        );

        payroll.setTotalWorkingDays(totalWorkingDays);

        // Attendance data from Feign
        payroll.setPresentDays(presentDays);

        payroll.setAbsentDays(absentDays);

        payroll.setAllowances(
                request.getAllowances()
        );

        payroll.setDeductions(
                request.getDeductions()
        );

        payroll.setAbsenceDeduction(absenceDeduction);

        payroll.setGrossSalary(grossSalary);

        payroll.setNetSalary(netSalary);
    }

    // ----------------------------------------
    // CONVERT ENTITY TO RESPONSE DTO
    // ----------------------------------------

    private PayrollResponseDto convertToResponse(
            Payroll payroll
    ) {

        return PayrollResponseDto.builder()

                .id(payroll.getId())

                .employeeId(payroll.getEmployeeId())

                .salaryMonth(payroll.getSalaryMonth())

                .salaryYear(payroll.getSalaryYear())

                .basicSalary(payroll.getBasicSalary())

                .totalWorkingDays(
                        payroll.getTotalWorkingDays()
                )

                .presentDays(payroll.getPresentDays())

                .absentDays(payroll.getAbsentDays())

                .allowances(payroll.getAllowances())

                .deductions(payroll.getDeductions())

                .absenceDeduction(
                        payroll.getAbsenceDeduction()
                )

                .grossSalary(payroll.getGrossSalary())

                .netSalary(payroll.getNetSalary())

                .status(payroll.getStatus())

                .generatedAt(payroll.getGeneratedAt())

                .updatedAt(payroll.getUpdatedAt())

                .paidAt(payroll.getPaidAt())

                .build();
    }
}