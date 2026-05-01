import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { getDb } from '../database';
import { createDetector } from '../engine';
import { InternalMatch } from '../engine/types';
import { config } from '../config';
import { PIIType } from '../../../shared/types';

export interface ProgressCallback {
  (data: { taskId: string; fileId: string; processedLines: number; totalLines: number; matchesFound: number; status: string }): void;
}

let progressCallback: ProgressCallback | undefined;

export function setProgressCallback(cb: ProgressCallback) {
  progressCallback = cb;
}

export function createTask(files: Express.Multer.File[]): string {
  const db = getDb();
  const taskId = uuidv4();

  db.prepare('INSERT INTO tasks (id, status, total_files) VALUES (?, ?, ?)').run(taskId, 'pending', files.length);

  for (const file of files) {
    const fileId = uuidv4();
    db.prepare(
      'INSERT INTO task_files (id, task_id, original_name, stored_path, file_size) VALUES (?, ?, ?, ?, ?)'
    ).run(fileId, taskId, file.originalname, file.path, file.size);
  }

  setImmediate(() => processTask(taskId));
  return taskId;
}

async function processTask(taskId: string) {
  const db = getDb();

  try {
    db.prepare("UPDATE tasks SET status = 'processing', updated_at = datetime('now') WHERE id = ?").run(taskId);

    const files = db.prepare('SELECT * FROM task_files WHERE task_id = ?').all(taskId) as any[];
    const detector = createDetector();

    let totalLines = 0;
    let totalMatches = 0;

    for (const file of files) {
      db.prepare("UPDATE task_files SET status = 'processing' WHERE id = ?").run(file.id);

      detector.setProgressCallback((progress) => {
        if (progressCallback) {
          progressCallback({
            taskId,
            fileId: file.id,
            processedLines: progress.processedLines,
            totalLines: 0,
            matchesFound: progress.matchesFound,
            status: 'processing',
          });
        }
      });

      const result = await detector.detectFile(file.stored_path);

      db.prepare(
        "UPDATE task_files SET status = 'completed', total_lines = ?, processed_lines = ? WHERE id = ?"
      ).run(result.totalLines, result.totalLines, file.id);

      const insertDetection = db.prepare(
        `INSERT INTO detections (task_id, file_id, pii_type, sensitivity, matched_value, masked_value, line_number, column_start, match_length, context, rule_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      const insertBatch = db.transaction((matches: InternalMatch[]) => {
        for (const match of matches) {
          insertDetection.run(
            taskId, file.id, match.type, match.sensitivity,
            match.value, match.masked, match.line, match.column,
            match.length, match.context, match.ruleName
          );
        }
      });

      insertBatch(result.matches);
      totalLines += result.totalLines;
      totalMatches += result.matches.length;
    }

    db.prepare(
      "UPDATE tasks SET status = 'completed', total_lines = ?, total_matches = ?, completed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
    ).run(totalLines, totalMatches, taskId);

    if (progressCallback) {
      progressCallback({ taskId, fileId: '', processedLines: totalLines, totalLines, matchesFound: totalMatches, status: 'completed' });
    }
  } catch (error: any) {
    db.prepare(
      "UPDATE tasks SET status = 'failed', error_message = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(error.message, taskId);

    if (progressCallback) {
      progressCallback({ taskId, fileId: '', processedLines: 0, totalLines: 0, matchesFound: 0, status: 'failed' });
    }
  }
}

export function getTask(taskId: string) {
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as any;
  if (!task) return null;

  const files = db.prepare('SELECT * FROM task_files WHERE task_id = ?').all(taskId);
  const detections = db.prepare(
    'SELECT pii_type, sensitivity, matched_value, masked_value, line_number, column_start, match_length, context, rule_name FROM detections WHERE task_id = ? ORDER BY line_number, column_start'
  ).all(taskId) as any[];

  const summary: Record<string, number> = {};
  for (const d of detections) {
    summary[d.pii_type] = (summary[d.pii_type] || 0) + 1;
  }

  return {
    id: task.id,
    status: task.status,
    createdAt: task.created_at,
    updatedAt: task.updated_at,
    completedAt: task.completed_at,
    totalFiles: task.total_files,
    totalLines: task.total_lines,
    totalMatches: task.total_matches,
    errorMessage: task.error_message,
    files: files.map((f: any) => ({
      id: f.id,
      taskId: f.task_id,
      originalName: f.original_name,
      fileSize: f.file_size,
      totalLines: f.total_lines,
      processedLines: f.processed_lines,
      status: f.status,
    })),
    matches: detections.map((d: any) => ({
      type: d.pii_type,
      sensitivity: d.sensitivity,
      value: d.matched_value,
      masked: d.masked_value,
      line: d.line_number,
      column: d.column_start,
      length: d.match_length,
      context: d.context,
      ruleName: d.rule_name,
    })),
    summary,
  };
}

export function listTasks(page = 1, pageSize = 20, status?: string) {
  const db = getDb();
  let where = '';
  const params: any[] = [];

  if (status) {
    where = 'WHERE status = ?';
    params.push(status);
  }

  const total = (db.prepare(`SELECT COUNT(*) as count FROM tasks ${where}`).get(...params) as any).count;
  const tasks = db.prepare(
    `SELECT * FROM tasks ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, pageSize, (page - 1) * pageSize) as any[];

  return {
    tasks: tasks.map(t => ({
      id: t.id,
      status: t.status,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      completedAt: t.completed_at,
      totalFiles: t.total_files,
      totalLines: t.total_lines,
      totalMatches: t.total_matches,
      errorMessage: t.error_message,
    })),
    total,
    page,
    pageSize,
  };
}

export function getFileContent(taskId: string, fileId: string): string | null {
  const db = getDb();
  const file = db.prepare('SELECT stored_path FROM task_files WHERE id = ? AND task_id = ?').get(fileId, taskId) as any;
  if (!file) return null;
  try {
    return fs.readFileSync(file.stored_path, 'utf-8');
  } catch {
    return null;
  }
}
