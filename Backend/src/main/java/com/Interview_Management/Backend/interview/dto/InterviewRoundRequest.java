package com.Interview_Management.Backend.interview.dto;

import com.Interview_Management.Backend.interview.InterviewRoundStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import org.hibernate.validator.constraints.URL;

public record InterviewRoundRequest(
        @NotBlank @Size(max = 255) String roundName,
        @NotNull InterviewRoundStatus status,
        @NotNull Instant scheduledAt,
        @NotNull @Min(1) @Max(1440) Integer durationMinutes,
        @URL @Size(max = 2048) String meetingUrl) {
}
