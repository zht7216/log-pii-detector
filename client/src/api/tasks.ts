import api from './index';

export async function getTasks(page = 1, pageSize = 20, status?: string) {
  const params: any = { page, pageSize };
  if (status) params.status = status;
  const res = await api.get('/tasks', { params });
  return res.data;
}

export async function getTask(id: string) {
  const res = await api.get(`/tasks/${id}`);
  return res.data;
}

export async function getFileContent(taskId: string, fileId: string) {
  const res = await api.get(`/tasks/${taskId}/file/${fileId}/content`);
  return res.data.content;
}

export function downloadReport(taskId: string) {
  window.open(`/api/tasks/${taskId}/report`, '_blank');
}
