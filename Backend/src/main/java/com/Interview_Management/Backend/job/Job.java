package com.Interview_Management.Backend.job;

import com.Interview_Management.Backend.activity.ApplicationActivity;
import com.Interview_Management.Backend.common.model.AuditedEntity;
import com.Interview_Management.Backend.company.Company;
import com.Interview_Management.Backend.coverletter.CoverLetter;
import com.Interview_Management.Backend.interview.InterviewRound;
import com.Interview_Management.Backend.note.Note;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "jobs", indexes = {
        @Index(name = "idx_jobs_company", columnList = "company_id"),
        @Index(name = "idx_jobs_status", columnList = "applied_status"),
        @Index(name = "idx_jobs_deadline", columnList = "deadline"),
        @Index(name = "idx_jobs_applied_date", columnList = "applied_date"),
        @Index(name = "idx_jobs_created_at", columnList = "created_at")
})
@Getter
@Setter
@NoArgsConstructor
public class Job extends AuditedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    @Setter(AccessLevel.NONE)
    @Getter(AccessLevel.NONE)
    private Integer id;

    public Integer getId() {
        return id;
    }

    @Column(name = "job_title", nullable = false, length = 255)
    private String jobTitle;

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;

    @Enumerated(EnumType.STRING)
    @Column(name = "applied_status", nullable = false, length = 30)
    private ApplicationStatus appliedStatus = ApplicationStatus.PLANNED;

    @Column(name = "applied_date")
    private LocalDate appliedDate;

    private LocalDate deadline;

    @Column(name = "job_url", length = 2048)
    private String jobUrl;

    @Column(name = "application_url", length = 2048)
    private String applicationUrl;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id", nullable = false, columnDefinition = "INT")
    private Company company;

    @Transient
    public Integer getJobId() {
        return id;
    }

    @Transient
    public Integer getCompanyId() {
        return company == null ? null : company.getId();
    }

    @Column(length = 255)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_mode", nullable = false, length = 30)
    private WorkMode workMode = WorkMode.NOT_SPECIFIED;

    @Enumerated(EnumType.STRING)
    @Column(name = "job_type", nullable = false, length = 30)
    private JobType jobType = JobType.OTHER;

    @Column(name = "required_skills", columnDefinition = "TEXT")
    private String requiredSkills;

    @Column(name = "eligibility_criteria", columnDefinition = "TEXT")
    private String eligibilityCriteria;

    @Column(name = "salary_min", precision = 12, scale = 2)
    private BigDecimal salaryMin;

    @Column(name = "salary_max", precision = 12, scale = 2)
    private BigDecimal salaryMax;

    @Column(length = 100)
    private String source;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobPriority priority = JobPriority.MEDIUM;

    @OneToMany(mappedBy = "job", fetch = FetchType.LAZY,
            cascade = CascadeType.ALL, orphanRemoval = true)
    @Setter(AccessLevel.NONE)
    private List<Note> notes = new ArrayList<>();

    @OneToMany(mappedBy = "job", fetch = FetchType.LAZY,
            cascade = CascadeType.ALL, orphanRemoval = true)
    @Setter(AccessLevel.NONE)
    private List<InterviewRound> interviewRounds = new ArrayList<>();

    public void addInterviewRound(InterviewRound round) {
        round.attachTo(this);
        interviewRounds.add(round);
    }

    @OneToMany(mappedBy = "job", fetch = FetchType.LAZY,
            cascade = CascadeType.ALL, orphanRemoval = true)
    @Setter(AccessLevel.NONE)
    private List<ApplicationActivity> activities = new ArrayList<>();

    @OneToMany(mappedBy = "job", fetch = FetchType.LAZY,
            cascade = CascadeType.ALL, orphanRemoval = true)
    @Setter(AccessLevel.NONE)
    private List<CoverLetter> coverLetters = new ArrayList<>();
}
