package com.Interview_Management.Backend.job.dto;

import com.Interview_Management.Backend.job.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record JobStatusRequest(@NotNull ApplicationStatus status) {
}
