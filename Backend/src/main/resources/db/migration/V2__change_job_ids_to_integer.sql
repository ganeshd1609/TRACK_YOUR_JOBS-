-- Add generated integer IDs while retaining the UUID keys long enough to remap child foreign keys.
ALTER TABLE jobs
    ADD COLUMN new_id INT NOT NULL AUTO_INCREMENT,
    ADD UNIQUE INDEX uq_jobs_new_id (new_id);

ALTER TABLE notes ADD COLUMN new_job_id INT NULL;
UPDATE notes child
JOIN jobs parent ON parent.id = child.job_id
SET child.new_job_id = parent.new_id;
ALTER TABLE notes
    DROP FOREIGN KEY fk_notes_job,
    DROP INDEX idx_notes_job,
    DROP COLUMN job_id,
    CHANGE COLUMN new_job_id job_id INT NOT NULL,
    ADD INDEX idx_notes_job (job_id);

ALTER TABLE interview_rounds ADD COLUMN new_job_id INT NULL;
UPDATE interview_rounds child
JOIN jobs parent ON parent.id = child.job_id
SET child.new_job_id = parent.new_id;
ALTER TABLE interview_rounds
    DROP FOREIGN KEY fk_interview_rounds_job,
    DROP INDEX idx_interviews_job,
    DROP COLUMN job_id,
    CHANGE COLUMN new_job_id job_id INT NOT NULL,
    ADD INDEX idx_interviews_job (job_id);

ALTER TABLE application_activities ADD COLUMN new_job_id INT NULL;
UPDATE application_activities child
JOIN jobs parent ON parent.id = child.job_id
SET child.new_job_id = parent.new_id;
ALTER TABLE application_activities
    DROP FOREIGN KEY fk_application_activities_job,
    DROP INDEX idx_activities_job_occurred,
    DROP COLUMN job_id,
    CHANGE COLUMN new_job_id job_id INT NOT NULL,
    ADD INDEX idx_activities_job_occurred (job_id, occurred_at);

ALTER TABLE cover_letters ADD COLUMN new_job_id INT NULL;
UPDATE cover_letters child
JOIN jobs parent ON parent.id = child.job_id
SET child.new_job_id = parent.new_id;
ALTER TABLE cover_letters
    DROP FOREIGN KEY fk_cover_letters_job,
    DROP INDEX idx_cover_letters_job,
    DROP COLUMN job_id,
    CHANGE COLUMN new_job_id job_id INT NOT NULL,
    ADD INDEX idx_cover_letters_job (job_id);

ALTER TABLE jobs
    DROP PRIMARY KEY,
    DROP COLUMN id,
    CHANGE COLUMN new_id id INT NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (id);
ALTER TABLE jobs DROP INDEX uq_jobs_new_id;

ALTER TABLE notes
    ADD CONSTRAINT fk_notes_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE;
ALTER TABLE interview_rounds
    ADD CONSTRAINT fk_interview_rounds_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE;
ALTER TABLE application_activities
    ADD CONSTRAINT fk_application_activities_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE;
ALTER TABLE cover_letters
    ADD CONSTRAINT fk_cover_letters_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE;
