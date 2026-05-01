CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  total_files INTEGER DEFAULT 0,
  total_lines INTEGER DEFAULT 0,
  total_matches INTEGER DEFAULT 0,
  error_message TEXT
);

CREATE TABLE IF NOT EXISTS task_files (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  original_name TEXT NOT NULL,
  stored_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  total_lines INTEGER DEFAULT 0,
  processed_lines INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS detections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  file_id TEXT NOT NULL REFERENCES task_files(id),
  pii_type TEXT NOT NULL,
  sensitivity TEXT NOT NULL,
  matched_value TEXT NOT NULL,
  masked_value TEXT NOT NULL,
  line_number INTEGER NOT NULL,
  column_start INTEGER NOT NULL,
  match_length INTEGER NOT NULL,
  context TEXT,
  rule_name TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_detections_task ON detections(task_id);
CREATE INDEX IF NOT EXISTS idx_detections_type ON detections(pii_type);
CREATE INDEX IF NOT EXISTS idx_detections_file_line ON detections(file_id, line_number);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_created ON tasks(created_at);
