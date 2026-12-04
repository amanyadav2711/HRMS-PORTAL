package org.example.dto;

public class LoginResponse {

    private Long id;
    private String name;
    private String email;
    private String designation;
    private String stack;

    public LoginResponse() {
    }

    public LoginResponse(
            Long id,
            String name,
            String email,
            String designation,
            String stack) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.designation = designation;
        this.stack = stack;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getDesignation() {
        return designation;
    }

    public String getStack() {
        return stack;
    }
}