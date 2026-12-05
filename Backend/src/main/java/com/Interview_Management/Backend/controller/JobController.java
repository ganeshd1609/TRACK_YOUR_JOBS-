
package com.Interview_Management.Backend.controller;

import com.Interview_Management.Backend.job.ApplicationStatus;
import com.Interview_Management.Backend.job.dto.JobCreateRequest;
import com.Interview_Management.Backend.job.dto.JobResponse;
import com.Interview_Management.Backend.job.dto.JobStatusRequest;
import com.Interview_Management.Backend.job.dto.JobUpdateRequest;
import com.Interview_Management.Backend.job.dto.PagedResponse;
import com.Interview_Management.Backend.service.JobService;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    public ResponseEntity<JobResponse> create(@Valid @RequestBody JobCreateRequest request) {
        JobResponse response = jobService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
                .buildAndExpand(response.id()).toUri();
        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    public PagedResponse<JobResponse> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) Integer companyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate deadlineFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate deadlineTo,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection) {
        return jobService.list(page, size, search, status, companyId, deadlineFrom, deadlineTo,
                sortBy, sortDirection);
    }

    @GetMapping("/{id}")
    public JobResponse get(@PathVariable Integer id) {
        return jobService.get(id);
    }

    @PutMapping("/{id}")
    public JobResponse update(@PathVariable Integer id, @Valid @RequestBody JobUpdateRequest request) {
        return jobService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public JobResponse changeStatus(@PathVariable Integer id, @Valid @RequestBody JobStatusRequest request) {
        return jobService.changeStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        jobService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
