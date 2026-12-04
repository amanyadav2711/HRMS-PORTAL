
package org.example.service;

import org.example.entity.Employee;
import org.example.repository.EmployeeRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class LoginService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public LoginService(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Employee login(String email, String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            return null;
        }

        Optional<Employee> employeeOptional =
                employeeRepository.findByEmail(email.trim());

        if (employeeOptional.isEmpty()) {
            return null;
        }

        Employee employee = employeeOptional.get();

        boolean valid = passwordEncoder.matches(
                password,
                employee.getPassword()
        );

        if (valid) {
            return employee;
        }

        return null;
    }
}
