import api from './index';

export async function getStats(startDate?: string, endDate?: string) {
  const params: any = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  const res = await api.get('/stats', { params });
  return res.data;
}
