package com.Interview_Management.Backend.job.dto;

import java.math.BigDecimal;

public record JobListingAutofillResponse(
        boolean found,
        String jobTitle,
        String companyName,
        String location,
        String jobDescription,
        String requiredSkills,
        String eligibilityCriteria,
        BigDecimal salaryMin,
        BigDecimal salaryMax,
        String workMode,
        String jobType,
        String applicationUrl,
        String message) {
}
