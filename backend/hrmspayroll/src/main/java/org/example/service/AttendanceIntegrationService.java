package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.client.AttendanceClient;
import org.example.dto.AttendanceSummaryDto;

import feign.FeignException;

import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.databind.JsonNode;

@Service
@RequiredArgsConstructor
public class AttendanceIntegrationService {

    private final AttendanceClient attendanceClient;

    private final CircuitBreakerFactory<?, ?>
            circuitBreakerFactory;

    // ----------------------------------------
    // GET COMPLETE ATTENDANCE HISTORY
    // ----------------------------------------

    public JsonNode getEmployeeAttendance(
            Long employeeId
    ) {

        return circuitBreakerFactory

                .create("attendanceService")

                .run(

                        () -> attendanceClient
                                .getAttendanceByEmployeeId(
                                        employeeId
                                ),

                        throwable -> {
                            throw attendanceError(
                                    employeeId, throwable
                            );
                        }
                );
    }

    // ----------------------------------------
    // GET MONTHLY ATTENDANCE SUMMARY
    // ----------------------------------------

    public AttendanceSummaryDto getMonthlyAttendance(

            Long employeeId,

            Integer month,

            Integer year
    ) {

        return circuitBreakerFactory

                .create("attendanceService")

                .run(

                        () -> attendanceClient
                                .getMonthlyAttendance(
                                        employeeId,
                                        month,
                                        year
                                ),

                        throwable -> {
                            throw attendanceError(
                                    employeeId, throwable
                            );
                        }
                );
    }

    // ----------------------------------------
    // ERROR HANDLING / FALLBACK
    // ----------------------------------------

    private ResponseStatusException attendanceError(

            Long employeeId,

            Throwable throwable
    ) {

        Throwable cause = throwable;

        while (cause != null) {

            if (cause instanceof FeignException.NotFound) {

                return new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee or attendance resource not found",
                        throwable
                );
            }

            if (cause instanceof FeignException.BadRequest) {

                return new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid attendance request",
                        throwable
                );
            }

            cause = cause.getCause();
        }

        return new ResponseStatusException(

                HttpStatus.SERVICE_UNAVAILABLE,

                "Unable to retrieve attendance for employee "
                        + employeeId
                        + ". Please try again later.",

                throwable
        );
    }
}