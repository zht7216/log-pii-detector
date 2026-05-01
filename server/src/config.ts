import path from 'path';

export const config = {
  port: 3001,
  uploadDir: path.resolve(__dirname, '../uploads'),
  dataDir: path.resolve(__dirname, '../data'),
  maxFileSize: 100 * 1024 * 1024,
  allowedExtensions: ['.log', '.txt', '.csv', '.json', '.xml'],
};
