CREATE TABLE companies (
    id BINARY(16) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    about TEXT NULL,
    website_url VARCHAR(2048) NULL,
    careers_url VARCHAR(2048) NULL,
    location VARCHAR(255) NULL,
    industry VARCHAR(255) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_companies_name (company_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE jobs (
    id BINARY(16) NOT NULL,
    job_title VARCHAR(255) NOT NULL,
    job_description TEXT NULL,
    applied_status VARCHAR(30) NOT NULL DEFAULT 'PLANNED',
    applied_date DATE NULL,
    deadline DATE NULL,
    job_url VARCHAR(2048) NULL,
    application_url VARCHAR(2048) NULL,
    company_id BINARY(16) NOT NULL,
    location VARCHAR(255) NULL,
    work_mode VARCHAR(30) NOT NULL DEFAULT 'NOT_SPECIFIED',
    job_type VARCHAR(30) NOT NULL DEFAULT 'OTHER',
    required_skills TEXT NULL,
    eligibility_criteria TEXT NULL,
    salary_min DECIMAL(12,2) NULL,
    salary_max DECIMAL(12,2) NULL,
    source VARCHAR(100) NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_jobs_company (company_id),
    INDEX idx_jobs_status (applied_status),
    INDEX idx_jobs_deadline (deadline),
    INDEX idx_jobs_applied_date (applied_date),
    INDEX idx_jobs_created_at (created_at),
    CONSTRAINT fk_jobs_company FOREIGN KEY (company_id)
        REFERENCES companies (id) ON DELETE RESTRICT,
    CONSTRAINT chk_jobs_salary_range CHECK (
        salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notes (
    id BINARY(16) NOT NULL,
    job_id BINARY(16) NOT NULL,
    note TEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_notes_job (job_id),
    CONSTRAINT fk_notes_job FOREIGN KEY (job_id)
        REFERENCES jobs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE interview_rounds (
    id BINARY(16) NOT NULL,
    job_id BINARY(16) NOT NULL,
    round_name VARCHAR(255) NOT NULL,
    round_number INT NULL,
    scheduled_at DATETIME(6) NOT NULL,
    timezone VARCHAR(64) NULL,
    duration_minutes INT NULL,
    interview_mode VARCHAR(20) NULL,
    meeting_url VARCHAR(2048) NULL,
    location VARCHAR(255) NULL,
    interviewer_name VARCHAR(255) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
    outcome VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    preparation_notes TEXT NULL,
    questions_asked TEXT NULL,
    feedback TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_interviews_job (job_id),
    INDEX idx_interviews_schedule_status (scheduled_at, status),
    CONSTRAINT fk_interview_rounds_job FOREIGN KEY (job_id)
        REFERENCES jobs (id) ON DELETE CASCADE,
    CONSTRAINT chk_interview_duration CHECK (duration_minutes IS NULL OR duration_minutes > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE application_activities (
    id BINARY(16) NOT NULL,
    job_id BINARY(16) NOT NULL,
    activity_type VARCHAR(40) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    occurred_at DATETIME(6) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_activities_job_occurred (job_id, occurred_at),
    CONSTRAINT fk_application_activities_job FOREIGN KEY (job_id)
        REFERENCES jobs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cover_letters (
    id BINARY(16) NOT NULL,
    job_id BINARY(16) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    tone VARCHAR(20) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_cover_letters_job (job_id),
    CONSTRAINT fk_cover_letters_job FOREIGN KEY (job_id)
        REFERENCES jobs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE user_profiles (
    id BINARY(16) NOT NULL,
    singleton_key TINYINT NOT NULL DEFAULT 1,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(320) NULL,
    phone VARCHAR(50) NULL,
    headline VARCHAR(255) NULL,
    summary TEXT NULL,
    education TEXT NULL,
    skills TEXT NULL,
    projects TEXT NULL,
    experience TEXT NULL,
    resume_text TEXT NULL,
    linkedin_url VARCHAR(2048) NULL,
    github_url VARCHAR(2048) NULL,
    portfolio_url VARCHAR(2048) NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uq_user_profiles_singleton UNIQUE (singleton_key),
    CONSTRAINT chk_user_profiles_singleton CHECK (singleton_key = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
