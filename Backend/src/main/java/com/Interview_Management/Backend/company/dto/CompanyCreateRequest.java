package com.Interview_Management.Backend.company.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;

public record CompanyCreateRequest(
        @NotBlank @Size(max = 255) String companyName,
        String about,
        @URL @Size(max = 2048) String websiteUrl,
        @URL @Size(max = 2048) String careersUrl,
        @Size(max = 255) String location,
        @Size(max = 255) String industry) {
}
