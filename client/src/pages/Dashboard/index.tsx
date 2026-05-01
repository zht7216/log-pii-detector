import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Empty, Spin } from 'antd';
import { FileSearchOutlined, FileOutlined, WarningOutlined, SafetyOutlined } from '@ant-design/icons';
import { getStats } from '../../api/stats';
import { PII_TYPE_LABELS, SENSITIVITY_COLORS, SENSITIVITY_LABELS } from '../../utils/constants';
import { PIIType, SensitivityLevel } from '../../../../shared/types';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats().then(data => {
      setStats(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!stats) return <Empty description="暂无数据" />;

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="检测任务总数" value={stats.totalTasks} prefix={<FileSearchOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="处理文件数" value={stats.totalFiles} prefix={<FileOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="发现敏感信息" value={stats.totalMatches} prefix={<WarningOutlined />} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="高危信息" value={stats.bySensitivity?.high || 0} prefix={<SafetyOutlined />} valueStyle={{ color: '#f5222d' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="按类型分布">
            {stats.byType.length === 0 ? (
              <Empty description="暂无数据" />
            ) : (
              <div>
                {stats.byType.map((item: any) => (
                  <div key={item.type} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <span>{(PII_TYPE_LABELS as any)[item.type] || item.type}</span>
                    <span style={{ fontWeight: 600 }}>{item.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="按敏感度分布">
            {Object.entries(stats.bySensitivity).map(([level, count]) => (
              <div key={level} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: SENSITIVITY_COLORS[level as SensitivityLevel] }}>
                  {SENSITIVITY_LABELS[level as SensitivityLevel] || level} 敏感度
                </span>
                <span style={{ fontWeight: 600 }}>{count as number}</span>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      {stats.trend.length > 0 && (
        <Card title="检测趋势（近30天）" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', height: 120, gap: 4 }}>
            {stats.trend.map((item: any) => {
              const maxCount = Math.max(...stats.trend.map((t: any) => t.count), 1);
              const height = Math.max((item.count / maxCount) * 100, 4);
              return (
                <div key={item.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '100%', height, background: '#1890ff', borderRadius: 2 }} title={`${item.date}: ${item.count}`} />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: '#999' }}>
            <span>{stats.trend[0]?.date}</span>
            <span>{stats.trend[stats.trend.length - 1]?.date}</span>
          </div>
        </Card>
      )}
    </div>
  );
}
