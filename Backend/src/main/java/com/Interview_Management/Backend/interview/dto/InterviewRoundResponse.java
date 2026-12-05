package com.Interview_Management.Backend.interview.dto;

import com.Interview_Management.Backend.interview.InterviewRoundStatus;
import java.time.Instant;
import java.util.UUID;

public record InterviewRoundResponse(
        UUID id,
        Integer jobId,
        String roundName,
        InterviewRoundStatus status,
        Instant scheduledAt,
        Integer durationMinutes,
        String meetingUrl,
        String jobTitle,
        String companyName) {
}
