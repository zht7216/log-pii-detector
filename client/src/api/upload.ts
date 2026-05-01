import api from './index';

export async function uploadFiles(files: File[], onProgress?: (percent: number) => void) {
  const formData = new FormData();
  files.forEach(f => formData.append('files', f));

  const res = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (e.total && onProgress) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });
  return res.data;
}
