package org.example.repository;

import org.example.entity.Payroll;
import org.example.enums.PayrollStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PayrollRepository
        extends JpaRepository<Payroll, Long> {

    // Find all payrolls of a particular employee
    List<Payroll> findByEmployeeId(Long employeeId);

    // Find payrolls by month and year
    List<Payroll> findBySalaryMonthAndSalaryYear(
            Integer salaryMonth,
            Integer salaryYear
    );

    // Check whether payroll already exists
    boolean existsByEmployeeIdAndSalaryMonthAndSalaryYear(
            Long employeeId,
            Integer salaryMonth,
            Integer salaryYear
    );

    // Check duplicate payroll while updating
    boolean existsByEmployeeIdAndSalaryMonthAndSalaryYearAndIdNot(
            Long employeeId,
            Integer salaryMonth,
            Integer salaryYear,
            Long id
    );

    // Find payroll by payment status
    List<Payroll> findByStatus(PayrollStatus status);
}