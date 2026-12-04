package org.example.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

import org.example.dto.PayrollRequestDto;
import org.example.dto.PayrollResponseDto;
import org.example.enums.PayrollStatus;
import org.example.service.PayrollService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/payroll")
@RequiredArgsConstructor
public class PayrollController {

    private final PayrollService payrollService;

    // ----------------------------------------
    // GENERATE PAYROLL
    // ----------------------------------------

    @PostMapping
    public ResponseEntity<PayrollResponseDto> generatePayroll(
            @Valid @RequestBody PayrollRequestDto request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(payrollService.generatePayroll(request));
    }

    // ----------------------------------------
    // GET PAYROLL BY ID
    // ----------------------------------------

    @GetMapping("/{id}")
    public ResponseEntity<PayrollResponseDto> getPayrollById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                payrollService.getPayrollById(id)
        );
    }

    // ----------------------------------------
    // GET ALL PAYROLLS
    // ----------------------------------------

    @GetMapping
    public ResponseEntity<List<PayrollResponseDto>>
    getAllPayrolls() {

        return ResponseEntity.ok(
                payrollService.getAllPayrolls()
        );
    }

    // ----------------------------------------
    // GET EMPLOYEE PAYROLL HISTORY
    // ----------------------------------------

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<PayrollResponseDto>>
    getEmployeePayroll(
            @PathVariable Long employeeId
    ) {

        return ResponseEntity.ok(
                payrollService.getPayrollByEmployeeId(employeeId)
        );
    }

    // ----------------------------------------
    // GET MONTHLY PAYROLL
    // ----------------------------------------

    @GetMapping("/monthly")
    public ResponseEntity<List<PayrollResponseDto>>
    getMonthlyPayroll(
            @RequestParam @Min(1) @Max(12) Integer month,
            @RequestParam @Min(2000) @Max(2100) Integer year
    ) {

        return ResponseEntity.ok(
                payrollService.getMonthlyPayroll(month, year)
        );
    }

    // ----------------------------------------
    // GET PAYROLL BY STATUS
    // ----------------------------------------

    @GetMapping("/status/{status}")
    public ResponseEntity<List<PayrollResponseDto>>
    getPayrollByStatus(
            @PathVariable PayrollStatus status
    ) {

        return ResponseEntity.ok(
                payrollService.getPayrollByStatus(status)
        );
    }

    // ----------------------------------------
    // UPDATE PAYROLL
    // ----------------------------------------

    @PutMapping("/{id}")
    public ResponseEntity<PayrollResponseDto> updatePayroll(
            @PathVariable Long id,
            @Valid @RequestBody PayrollRequestDto request
    ) {

        return ResponseEntity.ok(
                payrollService.updatePayroll(id, request)
        );
    }

    // ----------------------------------------
    // MARK PAYROLL AS PAID
    // ----------------------------------------

    @PatchMapping("/{id}/paid")
    public ResponseEntity<PayrollResponseDto> markAsPaid(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                payrollService.markAsPaid(id)
        );
    }

    // ----------------------------------------
    // DELETE PAYROLL
    // ----------------------------------------

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePayroll(
            @PathVariable Long id
    ) {

        payrollService.deletePayroll(id);

        return ResponseEntity.noContent().build();
    }

    // ----------------------------------------
    // SERVICE TEST
    // ----------------------------------------

    @GetMapping("/hello")
    public String hello() {

        return "Hello from HRMS Payroll Service!";
    }
}