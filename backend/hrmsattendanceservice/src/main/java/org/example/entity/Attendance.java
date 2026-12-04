
package org.example.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "attendance",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"empid", "attendancedate"}
                )
        }
)
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long attendanceId;

    // Many attendance records belong to one employee
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "empid", nullable = false)
    private Employee employee;

    @Column(name = "attendancedate", nullable = false)
    private LocalDate attendancedate;

    private LocalDateTime inTime;

    private LocalDateTime outTime;

    private String comment;

    // Default constructor
    public Attendance() {
    }

    // Parameterized constructor
    public Attendance(Employee employee,
                      LocalDate attendancedate,
                      LocalDateTime inTime,
                      LocalDateTime outTime,
                      String comment) {

        this.employee = employee;
        this.attendancedate = attendancedate;
        this.inTime = inTime;
        this.outTime = outTime;
        this.comment = comment;
    }

    // Getters and Setters

    public Long getAttendanceId() {
        return attendanceId;
    }

    public void setAttendanceId(Long attendanceId) {
        this.attendanceId = attendanceId;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public LocalDate getAttendancedate() {
        return attendancedate;
    }

    public void setAttendancedate(LocalDate attendancedate) {
        this.attendancedate = attendancedate;
    }

    public LocalDateTime getInTime() {
        return inTime;
    }

    public void setInTime(LocalDateTime inTime) {
        this.inTime = inTime;
    }

    public LocalDateTime getOutTime() {
        return outTime;
    }

    public void setOutTime(LocalDateTime outTime) {
        this.outTime = outTime;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}
