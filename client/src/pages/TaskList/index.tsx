import { useEffect, useState } from 'react';
import { Table, Tag, Button, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getTasks } from '../../api/tasks';
import dayjs from 'dayjs';

const statusMap: Record<string, { color: string; label: string }> = {
  pending: { color: 'default', label: '等待中' },
  processing: { color: 'processing', label: '检测中' },
  completed: { color: 'success', label: '已完成' },
  failed: { color: 'error', label: '失败' },
};

export default function TaskListPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>({ tasks: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchTasks = (p: number) => {
    setLoading(true);
    getTasks(p, 20).then(res => {
      setData(res);
      setLoading(false);
    });
  };

  useEffect(() => { fetchTasks(page); }, [page]);

  const columns = [
    {
      title: '任务ID',
      dataIndex: 'id',
      render: (id: string) => id.slice(0, 8),
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const s = statusMap[status] || { color: 'default', label: status };
        return <Tag color={s.color}>{s.label}</Tag>;
      },
    },
    {
      title: '文件数',
      dataIndex: 'totalFiles',
      width: 80,
    },
    {
      title: '总行数',
      dataIndex: 'totalLines',
      width: 100,
      render: (v: number) => v?.toLocaleString() || '-',
    },
    {
      title: '发现敏感信息',
      dataIndex: 'totalMatches',
      width: 120,
      render: (v: number) => (
        <span style={{ color: v > 0 ? '#f5222d' : '#52c41a', fontWeight: 600 }}>
          {v}
        </span>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      width: 100,
      render: (_: any, record: any) => (
        <Button type="link" onClick={() => navigate(`/tasks/${record.id}`)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <h3 style={{ margin: 0 }}>检测记录</h3>
        <Button type="primary" onClick={() => navigate('/upload')}>新建检测</Button>
      </Space>
      <Table
        dataSource={data.tasks}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          total: data.total,
          pageSize: 20,
          onChange: setPage,
        }}
      />
    </div>
  );
}
