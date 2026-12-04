
package org.example.service;

import org.example.entity.Employee;
import org.example.repository.EmployeeRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // 1. Add Employee
    public Employee addEmployee(Employee employee) {

        if (employee.getName() == null ||
                employee.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }

        if (employee.getEmail() == null ||
                employee.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        if (employee.getPassword() == null ||
                employee.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }

        String email = employee.getEmail().trim();

        if (employeeRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException(
                    "Email already registered");
        }

        employee.setId(null);
        employee.setEmail(email);

        // Encode password using the configured encoder
        employee.setPassword(
                passwordEncoder.encode(employee.getPassword())
        );

        return employeeRepository.save(employee);
    }

    // 2. Register Employee
    public Employee registerEmployee(Employee employee) {
        return addEmployee(employee);
    }

    // 3. Get All Employees
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // 4. Get Employee By ID
    public Employee getEmployeeById(long id) {
        return employeeRepository.findById(id).orElse(null);
    }

    // 5. Delete Employee By ID
    public String deleteEmployeeById(long id) {

        if (employeeRepository.existsById(id)) {
            employeeRepository.deleteById(id);
            return "Employee deleted successfully";
        }

        return "Employee not found with ID: " + id;
    }

    // 6. Update Employee By ID
    public Employee updateEmployeeById(
            long id, Employee newEmployee) {

        Employee employee =
                employeeRepository.findById(id).orElse(null);

        if (employee == null) {
            return null;
        }

        if (newEmployee.getName() != null &&
                !newEmployee.getName().isBlank()) {
            employee.setName(newEmployee.getName());
        }

        if (newEmployee.getEmail() != null &&
                !newEmployee.getEmail().isBlank()) {

            String email = newEmployee.getEmail().trim();

            Employee existing =
                    employeeRepository.findByEmail(email).orElse(null);

            if (existing != null &&
                    !existing.getId().equals(employee.getId())) {
                throw new IllegalArgumentException(
                        "Email already registered");
            }

            employee.setEmail(email);
        }

        if (newEmployee.getDesignation() != null) {
            employee.setDesignation(newEmployee.getDesignation());
        }

        if (newEmployee.getStack() != null) {
            employee.setStack(newEmployee.getStack());
        }

        // Update password only when a new one is provided
        if (newEmployee.getPassword() != null &&
                !newEmployee.getPassword().isBlank()) {

            employee.setPassword(
                    passwordEncoder.encode(newEmployee.getPassword())
            );
        }

        return employeeRepository.save(employee);
    }

    // 7. Verify Employee Login
    public boolean loginEmployee(String email, String password) {

        if (email == null || email.isBlank() ||
                password == null || password.isBlank()) {
            return false;
        }

        Employee employee = employeeRepository
                .findByEmail(email.trim())
                .orElse(null);

        if (employee == null || employee.getPassword() == null) {
            return false;
        }

        // Compare entered password with stored BCrypt hash
        return passwordEncoder.matches(
                password,
                employee.getPassword()
        );
    }
}
