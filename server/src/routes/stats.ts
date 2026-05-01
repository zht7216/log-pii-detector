import { Router, Request, Response } from 'express';
import { getStats } from '../services/stats-service';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;
  const stats = getStats(startDate, endDate);
  res.json(stats);
});

export default router;
