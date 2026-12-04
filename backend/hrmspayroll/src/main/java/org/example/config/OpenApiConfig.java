package org.example.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI payrollOpenAPI() {

        return new OpenAPI()
                .info(
                        new Info()
                                .title("HRMS Payroll Service API")
                                .version("1.0")
                                .description(
                                        "REST APIs for payroll generation, " +
                                                "salary calculation and payment status management"
                                )
                );
    }
}