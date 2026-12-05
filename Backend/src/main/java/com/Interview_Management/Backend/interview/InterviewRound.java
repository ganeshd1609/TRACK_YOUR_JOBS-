package com.Interview_Management.Backend.interview;

import com.Interview_Management.Backend.common.model.AuditedEntity;
import com.Interview_Management.Backend.job.Job;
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
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "interview_rounds", indexes = {
        @Index(name = "idx_interviews_job", columnList = "job_id"),
        @Index(name = "idx_interviews_schedule_status", columnList = "scheduled_at,status")
})
@Getter
@Setter
@NoArgsConstructor
public class InterviewRound extends AuditedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "BINARY(16)")
    @Setter(AccessLevel.NONE)
    @Getter(AccessLevel.NONE)
    private UUID id;

    public UUID getId() {
        return id;
    }

    public void attachTo(Job job) {
        this.job = job;
    }

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false, columnDefinition = "INT")
    private Job job;

    @Transient
    public UUID getInterviewId() {
        return id;
    }

    @Transient
    public Integer getJobId() {
        return job == null ? null : job.getId();
    }

    @Column(name = "round_name", nullable = false, length = 255)
    private String roundName;

    @Column(name = "round_number")
    private Integer roundNumber;

    @Column(name = "scheduled_at", nullable = false, columnDefinition = "DATETIME(6)")
    private Instant scheduledAt;

    @Column(length = 64)
    private String timezone;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Enumerated(EnumType.STRING)
    @Column(name = "interview_mode", length = 20)
    private InterviewMode interviewMode;

    @Column(name = "meeting_url", length = 2048)
    private String meetingUrl;

    @Column(length = 255)
    private String location;

    @Column(name = "interviewer_name", length = 255)
    private String interviewerName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private InterviewRoundStatus status = InterviewRoundStatus.SCHEDULED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private InterviewOutcome outcome = InterviewOutcome.PENDING;

    @Column(name = "preparation_notes", columnDefinition = "TEXT")
    private String preparationNotes;

    @Column(name = "questions_asked", columnDefinition = "TEXT")
    private String questionsAsked;

    @Column(columnDefinition = "TEXT")
    private String feedback;
}
