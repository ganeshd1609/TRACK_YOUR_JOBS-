package com.Interview_Management.Backend.controller;

import com.Interview_Management.Backend.job.dto.JobListingAutofillRequest;
import com.Interview_Management.Backend.job.dto.JobListingAutofillResponse;
import com.Interview_Management.Backend.service.JobListingAutofillService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/job-listings")
public class JobListingController {
    private final JobListingAutofillService autofillService;

    public JobListingController(JobListingAutofillService autofillService) {
        this.autofillService = autofillService;
    }

    @PostMapping("/autofill")
    public JobListingAutofillResponse autofill(@Valid @RequestBody JobListingAutofillRequest request) {
        return autofillService.extract(request.url());
    }
}
