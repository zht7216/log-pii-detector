import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { config } from './config';
import { getDb } from './database';
import { setupWebSocket } from './websocket/progress';
import uploadRouter from './routes/upload';
import tasksRouter from './routes/tasks';
import reportRouter from './routes/report';
import statsRouter from './routes/stats';

const app = express();
const server = createServer(app);

app.use(cors());
app.use(express.json());

getDb();

app.use('/api/upload', uploadRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/tasks', reportRouter);
app.use('/api/stats', statsRouter);

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({ error: '文件大小超过限制' });
    return;
  }
  res.status(500).json({ error: err.message || '服务器内部错误' });
});

setupWebSocket(server);

server.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
