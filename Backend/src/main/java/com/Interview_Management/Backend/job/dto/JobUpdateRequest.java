package com.Interview_Management.Backend.job.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import com.Interview_Management.Backend.job.JobType;
import com.Interview_Management.Backend.job.JobPriority;
import com.Interview_Management.Backend.job.WorkMode;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.hibernate.validator.constraints.URL;

public record JobUpdateRequest(
        @NotBlank @Size(max = 255) String jobTitle,
        String jobDescription,
        @PastOrPresent LocalDate appliedDate,
        LocalDate deadline,
        @URL @Size(max = 2048) String jobUrl,
        @URL @Size(max = 2048) String applicationUrl,
        @NotNull Integer companyId,
        @Size(max = 255) String location,
        WorkMode workMode,
        JobType jobType,
        String requiredSkills,
        String eligibilityCriteria,
        BigDecimal salaryMin,
        BigDecimal salaryMax,
        @Size(max = 100) String source,
        JobPriority priority) {

    @AssertTrue(message = "salaryMin must not exceed salaryMax")
    public boolean isSalaryRangeValid() {
        return salaryMin == null || salaryMax == null || salaryMin.compareTo(salaryMax) <= 0;
    }
}
