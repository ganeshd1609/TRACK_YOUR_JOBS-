package com.Interview_Management.Backend.interview;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewRoundRepository extends JpaRepository<InterviewRound, UUID> {
    List<InterviewRound> findAllByJob_IdOrderByScheduledAtAsc(Integer jobId);

    Optional<InterviewRound> findByIdAndJob_Id(UUID id, Integer jobId);
}
