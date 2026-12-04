package org.example.repository;

import org.example.entity.Attendance;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository
        extends JpaRepository<Attendance, Long> {

    // Find attendance for a particular date
    Optional<Attendance> findByEmployee_IdAndAttendancedate(
            Long employeeId,
            LocalDate attendancedate
    );

    // Get employee attendance history
    List<Attendance> findByEmployee_Id(Long employeeId);

    // Count employee attendance records
    long countByEmployee_Id(Long employeeId);

    // Retrieve monthly attendance records
    List<Attendance> findByEmployee_IdAndAttendancedateBetween(
            Long employeeId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Count distinct present days for a particular month
    @Query("""
            SELECT COUNT(DISTINCT a.attendancedate)
            FROM Attendance a
            WHERE a.employee.id = :employeeId
            AND a.attendancedate BETWEEN :startDate AND :endDate
            AND LOWER(a.comment) = 'present'
            AND a.inTime IS NOT NULL
            """)
    long countMonthlyPresentDays(
            @Param("employeeId") Long employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}