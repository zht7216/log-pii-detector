import { getDb } from '../database';

export function getStats(startDate?: string, endDate?: string) {
  const db = getDb();
  const params: any[] = [];
  let dateFilter = '';

  if (startDate && endDate) {
    dateFilter = 'WHERE t.created_at BETWEEN ? AND ?';
    params.push(startDate, endDate);
  }

  const totalTasks = (db.prepare(`SELECT COUNT(*) as c FROM tasks t ${dateFilter}`).get(...params) as any).c;
  const totalFiles = (db.prepare(`SELECT COUNT(*) as c FROM task_files tf JOIN tasks t ON t.id = tf.task_id ${dateFilter}`).get(...params) as any).c;
  const totalMatches = (db.prepare(`SELECT COALESCE(SUM(total_matches), 0) as c FROM tasks t ${dateFilter}`).get(...params) as any).c;

  const byType = db.prepare(
    `SELECT d.pii_type as type, COUNT(*) as count
     FROM detections d JOIN tasks t ON t.id = d.task_id
     ${dateFilter}
     GROUP BY d.pii_type ORDER BY count DESC`
  ).all(...params) as any[];

  const bySensitivity = db.prepare(
    `SELECT d.sensitivity, COUNT(*) as count
     FROM detections d JOIN tasks t ON t.id = d.task_id
     ${dateFilter}
     GROUP BY d.sensitivity`
  ).all(...params) as any[];

  const sensitivityMap: Record<string, number> = { high: 0, medium: 0, low: 0 };
  for (const row of bySensitivity) {
    sensitivityMap[row.sensitivity] = row.count;
  }

  const trend = db.prepare(
    `SELECT DATE(t.created_at) as date, SUM(t.total_matches) as count
     FROM tasks t
     ${dateFilter ? dateFilter : "WHERE t.status = 'completed'"}
     GROUP BY DATE(t.created_at)
     ORDER BY date DESC LIMIT 30`
  ).all(...params) as any[];

  return {
    totalTasks,
    totalFiles,
    totalMatches,
    byType: byType.map(r => ({ type: r.type, count: r.count })),
    bySensitivity: sensitivityMap,
    trend: trend.reverse(),
  };
}
