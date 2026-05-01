import { useState } from 'react';
import { Upload, Button, message, Card, Progress, Typography } from 'antd';
import { InboxOutlined, FileSearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { uploadFiles } from '../../api/upload';

const { Dragger } = Upload;
const { Title, Text } = Typography;

export default function UploadPage() {
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);

  const handleUpload = async () => {
    if (fileList.length === 0) {
      message.warning('请先选择文件');
      return;
    }

    setUploading(true);
    setUploadPercent(0);

    try {
      const result = await uploadFiles(fileList, (percent) => {
        setUploadPercent(percent);
      });
      message.success(`上传成功，共${result.filesCount}个文件，正在检测...`);
      navigate(`/tasks/${result.taskId}`);
    } catch (err: any) {
      message.error(err.response?.data?.error || '上传失败');
    } finally {
      setUploading(false);
      setUploadPercent(0);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Title level={4}>上传日志文件</Title>
      <Text type="secondary">支持 .log, .txt, .csv, .json, .xml 格式，单文件最大 100MB</Text>

      <Card style={{ marginTop: 16 }}>
        <Dragger
          multiple
          beforeUpload={(file, files) => {
            setFileList(prev => [...prev, ...files]);
            return false;
          }}
          onRemove={(file) => {
            setFileList(prev => prev.filter(f => f.name !== file.name));
          }}
          fileList={fileList.map((f, i) => ({ uid: String(i), name: f.name, size: f.size, status: 'done' as const }))}
          accept=".log,.txt,.csv,.json,.xml"
          disabled={uploading}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">支持批量上传多个日志文件</p>
        </Dragger>

        {uploading && (
          <Progress percent={uploadPercent} style={{ marginTop: 16 }} status="active" />
        )}

        <Button
          type="primary"
          icon={<FileSearchOutlined />}
          size="large"
          onClick={handleUpload}
          loading={uploading}
          disabled={fileList.length === 0}
          style={{ marginTop: 16, width: '100%' }}
        >
          {uploading ? '上传检测中...' : `开始检测 (${fileList.length} 个文件)`}
        </Button>
      </Card>
    </div>
  );
}
