package com.Interview_Management.Backend.controller;

import com.Interview_Management.Backend.interview.dto.InterviewRoundResponse;
import com.Interview_Management.Backend.service.InterviewRoundService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/interviews")
public class InterviewCalendarController {
    private final InterviewRoundService interviewRoundService;

    public InterviewCalendarController(InterviewRoundService interviewRoundService) {
        this.interviewRoundService = interviewRoundService;
    }

    @GetMapping
    public List<InterviewRoundResponse> listAll() {
        return interviewRoundService.listAll();
    }
}
