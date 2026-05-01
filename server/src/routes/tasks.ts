import { Router, Request, Response } from 'express';
import { getTask, listTasks, getFileContent } from '../services/task-service';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 20;
  const status = req.query.status as string | undefined;
  const result = listTasks(page, pageSize, status);
  res.json(result);
});

router.get('/:id', (req: Request, res: Response) => {
  const task = getTask(req.params.id as string);
  if (!task) {
    res.status(404).json({ error: '任务不存在' });
    return;
  }
  res.json(task);
});

router.get('/:id/file/:fileId/content', (req: Request, res: Response) => {
  const content = getFileContent(req.params.id as string, req.params.fileId as string);
  if (content === null) {
    res.status(404).json({ error: '文件不存在' });
    return;
  }
  res.json({ content });
});

export default router;
