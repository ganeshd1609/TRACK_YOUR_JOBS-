-- Generate integer company IDs and remap each job's foreign key before dropping UUID keys.
ALTER TABLE companies
    ADD COLUMN new_id INT NOT NULL AUTO_INCREMENT,
    ADD UNIQUE INDEX uq_companies_new_id (new_id);

ALTER TABLE jobs ADD COLUMN new_company_id INT NULL;
UPDATE jobs job_record
JOIN companies company_record ON company_record.id = job_record.company_id
SET job_record.new_company_id = company_record.new_id;

ALTER TABLE jobs
    DROP FOREIGN KEY fk_jobs_company,
    DROP INDEX idx_jobs_company,
    DROP COLUMN company_id,
    CHANGE COLUMN new_company_id company_id INT NOT NULL,
    ADD INDEX idx_jobs_company (company_id);

ALTER TABLE companies
    DROP PRIMARY KEY,
    DROP COLUMN id,
    CHANGE COLUMN new_id id INT NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (id);
ALTER TABLE companies DROP INDEX uq_companies_new_id;

ALTER TABLE jobs
    ADD CONSTRAINT fk_jobs_company FOREIGN KEY (company_id)
        REFERENCES companies (id) ON DELETE RESTRICT;
