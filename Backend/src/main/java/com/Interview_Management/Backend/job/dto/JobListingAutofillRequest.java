package com.Interview_Management.Backend.job.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;

public record JobListingAutofillRequest(
        @NotBlank @URL @Size(max = 2048) String url) {
}
