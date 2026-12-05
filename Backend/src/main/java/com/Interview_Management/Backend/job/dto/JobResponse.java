package com.Interview_Management.Backend.job.dto;

import com.Interview_Management.Backend.job.ApplicationStatus;
import com.Interview_Management.Backend.job.JobPriority;
import com.Interview_Management.Backend.job.JobType;
import com.Interview_Management.Backend.job.WorkMode;
import com.Interview_Management.Backend.interview.dto.InterviewRoundResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record JobResponse(
        Integer id,
        String jobTitle,
        String jobDescription,
        ApplicationStatus appliedStatus,
        LocalDate appliedDate,
        LocalDate deadline,
        String jobUrl,
        String applicationUrl,
        Integer companyId,
        String companyName,
        String location,
        WorkMode workMode,
        JobType jobType,
        String requiredSkills,
        String eligibilityCriteria,
        BigDecimal salaryMin,
        BigDecimal salaryMax,
        String source,
        JobPriority priority,
        Instant createdAt,
        Instant updatedAt,
        List<InterviewRoundResponse> interviewRounds) {
}
