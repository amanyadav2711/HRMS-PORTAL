
package org.example.controller;

import org.example.entity.Employee;
import org.example.service.EmployeeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/v1/user")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // 1. Welcome Page
    @GetMapping("/")
    public String home() {
        return "Welcome to ABES HRMS";
    }

    // 2. Add New Employee using RequestBody
    @PostMapping("/addEmp")
    public ResponseEntity<?> addEmployee(
            @RequestBody Employee employee) {

        try {
            Employee savedEmployee =
                    employeeService.addEmployee(employee);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(savedEmployee);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // 3. Register Employee
    @PostMapping("/register")
    public ResponseEntity<?> registerEmployee(
            @RequestBody Employee employee) {

        try {
            Employee savedEmployee =
                    employeeService.registerEmployee(employee);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(savedEmployee);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // 4. Get All Employees
    @GetMapping("/getEmp")
    public ResponseEntity<List<Employee>> getAllEmployees() {

        List<Employee> employees =
                employeeService.getAllEmployees();

        return ResponseEntity.ok(employees);
    }

    // 5. Find Employee By ID
    @GetMapping("/findbyid/{id}")
    public ResponseEntity<Employee> getEmployeeById(
            @PathVariable long id) {

        Employee employee =
                employeeService.getEmployeeById(id);

        if (employee == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(employee);
    }

    // 6. Delete Employee By ID
    @DeleteMapping("/deleteEmp/{id}")
    public ResponseEntity<String> deleteEmployee(
            @PathVariable long id) {

        if (employeeService.getEmployeeById(id) == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("Employee not found");
        }

        String result = employeeService.deleteEmployeeById(id);

        return ResponseEntity.ok(result);
    }

    // 7. Update Employee By ID
    @PutMapping("/updateEmp/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable long id,
            @RequestBody Employee employee) {

        Employee updatedEmployee =
                employeeService.updateEmployeeById(id, employee);

        if (updatedEmployee == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updatedEmployee);
    }

    // 8. Verify Login Credentials
    // This verifies credentials only; it does not create a login session.
    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(
            @RequestBody Map<String, String> credentials) {

        String email = credentials.get("email");
        String password = credentials.get("password");

        boolean valid =
                employeeService.loginEmployee(email, password);

        if (valid) {
            return ResponseEntity.ok(
                    Map.of("message", "Credentials verified")
            );
        }

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid email or password"));
    }
}
