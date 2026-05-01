import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { setProgressCallback } from '../services/task-service';

const clients = new Map<string, Set<WebSocket>>();

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws/progress' });

  wss.on('connection', (ws) => {
    let subscribedTask: string | null = null;

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'subscribe' && msg.taskId) {
          subscribedTask = msg.taskId;
          if (!clients.has(msg.taskId)) {
            clients.set(msg.taskId, new Set());
          }
          clients.get(msg.taskId)!.add(ws);
        }
      } catch {}
    });

    ws.on('close', () => {
      if (subscribedTask) {
        clients.get(subscribedTask)?.delete(ws);
      }
    });
  });

  setProgressCallback((data) => {
    const taskClients = clients.get(data.taskId);
    if (!taskClients) return;

    const message = JSON.stringify(data);
    for (const client of taskClients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }

    if (data.status === 'completed' || data.status === 'failed') {
      clients.delete(data.taskId);
    }
  });
}
