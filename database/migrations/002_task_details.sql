ALTER TABLE records ADD COLUMN task_details TEXT CHECK (task_details IS NULL OR json_valid(task_details));
