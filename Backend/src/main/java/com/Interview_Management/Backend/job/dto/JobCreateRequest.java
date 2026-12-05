package com.Interview_Management.Backend.job.dto;

import com.Interview_Management.Backend.job.ApplicationStatus;
import com.Interview_Management.Backend.job.JobPriority;
import com.Interview_Management.Backend.job.JobType;
import com.Interview_Management.Backend.job.WorkMode;
import com.Interview_Management.Backend.interview.dto.InterviewRoundRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.hibernate.validator.constraints.URL;

public record JobCreateRequest(
        @NotBlank @Size(max = 255) String jobTitle,
        String jobDescription,
        ApplicationStatus appliedStatus,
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
        JobPriority priority,
        List<@Valid InterviewRoundRequest> interviewRounds) {

    @AssertTrue(message = "appliedDate must be null for PLANNED or SAVED jobs")
    public boolean isAppliedDateValidForInitialStatus() {
        return appliedDate == null || appliedStatus != null
                && appliedStatus != ApplicationStatus.PLANNED
                && appliedStatus != ApplicationStatus.SAVED;
    }

    @AssertTrue(message = "salaryMin must not exceed salaryMax")
    public boolean isSalaryRangeValid() {
        return salaryMin == null || salaryMax == null || salaryMin.compareTo(salaryMax) <= 0;
    }
}
