
package org.example.controller;

import org.example.dto.LoginRequest;
import org.example.entity.Employee;
import org.example.service.LoginService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/v1/login")
public class LoginController {

    private final LoginService loginService;

    public LoginController(LoginService loginService) {
        this.loginService = loginService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody LoginRequest request) {

        Employee employee = loginService.login(
                request.getEmail(),
                request.getPassword()
        );

        if (employee != null) {

            Map<String, Object> employeeData = new HashMap<>();

            employeeData.put("id", employee.getId());
            employeeData.put("name", employee.getName());
            employeeData.put("email", employee.getEmail());
            employeeData.put("designation", employee.getDesignation());
            employeeData.put("stack", employee.getStack());

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login successful");
            response.put("status", "success");
            response.put("employee", employeeData);

            return ResponseEntity.ok(response);
        }

        Map<String, Object> error = new HashMap<>();
        error.put("message", "Invalid email or password");
        error.put("status", "error");

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(error);
    }
}
