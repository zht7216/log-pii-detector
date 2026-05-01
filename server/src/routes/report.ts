import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getTask } from '../services/task-service';
import { PII_TYPE_NAMES } from '../../../shared/types';

const router = Router();

router.get('/:id/report', (req: Request, res: Response) => {
  const task = getTask(req.params.id as string);
  if (!task) {
    res.status(404).json({ error: '任务不存在' });
    return;
  }

  if (task.status !== 'completed') {
    res.status(400).json({ error: '任务尚未完成' });
    return;
  }

  const bySensitivity: Record<string, number> = { high: 0, medium: 0, low: 0 };
  for (const match of task.matches) {
    bySensitivity[match.sensitivity] = (bySensitivity[match.sensitivity] || 0) + 1;
  }

  const report = {
    reportId: uuidv4(),
    generatedAt: new Date().toISOString(),
    task: {
      id: task.id,
      files: task.files.map(f => f.originalName),
      uploadTime: task.createdAt,
      totalLines: task.totalLines,
    },
    summary: {
      totalMatches: task.totalMatches,
      bySensitivity,
      byType: task.summary,
    },
    matches: task.matches.map(m => ({
      ...m,
      typeName: (PII_TYPE_NAMES as any)[m.type] || m.type,
    })),
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="pii-report-${task.id.slice(0, 8)}.json"`);
  res.json(report);
});

export default router;
