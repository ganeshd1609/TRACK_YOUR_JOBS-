package com.Interview_Management.Backend.activity;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationActivityRepository extends JpaRepository<ApplicationActivity, UUID> {
}
