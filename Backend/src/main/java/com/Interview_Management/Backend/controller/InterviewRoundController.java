package com.Interview_Management.Backend.controller;

import com.Interview_Management.Backend.interview.dto.InterviewRoundRequest;
import com.Interview_Management.Backend.interview.dto.InterviewRoundResponse;
import com.Interview_Management.Backend.service.InterviewRoundService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;

@RestController
@RequestMapping("/api/v1/jobs/{jobId}/interviews")
public class InterviewRoundController {
    private final InterviewRoundService interviewRoundService;

    public InterviewRoundController(InterviewRoundService interviewRoundService) {
        this.interviewRoundService = interviewRoundService;
    }

    @GetMapping
    public List<InterviewRoundResponse> list(@PathVariable Integer jobId) {
        return interviewRoundService.list(jobId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InterviewRoundResponse create(@PathVariable Integer jobId,
                                         @Valid @RequestBody InterviewRoundRequest request) {
        return interviewRoundService.create(jobId, request);
    }

    @PutMapping("/{interviewId}")
    public InterviewRoundResponse update(@PathVariable Integer jobId, @PathVariable UUID interviewId,
                                         @Valid @RequestBody InterviewRoundRequest request) {
        return interviewRoundService.update(jobId, interviewId, request);
    }

    @DeleteMapping("/{interviewId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer jobId, @PathVariable UUID interviewId) {
        interviewRoundService.delete(jobId, interviewId);
    }
}
