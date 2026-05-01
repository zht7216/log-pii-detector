import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Row as AntRow, Col, Tag, Spin, Button, Space, Descriptions, Select, Badge, Popover, Empty } from 'antd';
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import { getTask, getFileContent, downloadReport } from '../../api/tasks';
import { PII_TYPE_LABELS, SENSITIVITY_COLORS, SENSITIVITY_LABELS } from '../../utils/constants';
import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { FixedSizeList as List } from 'react-window';

interface Match {
  type: PIIType;
  sensitivity: SensitivityLevel;
  value: string;
  masked: string;
  line: number;
  column: number;
  length: number;
  context: string;
  ruleName: string;
}

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fileContent, setFileContent] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<PIIType[]>([]);
  const listRef = useRef<any>(null);

  const fetchTask = () => {
    if (!id) return;
    getTask(id).then(data => {
      setTask(data);
      setLoading(false);
      if (data.files?.length > 0 && data.status === 'completed') {
        getFileContent(id, data.files[0].id).then(content => {
          setFileContent(content.split('\n'));
        });
      }
    });
  };

  useEffect(() => {
    fetchTask();
    const interval = setInterval(() => {
      if (task?.status === 'processing' || task?.status === 'pending') {
        fetchTask();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [id, task?.status]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!task) return <Empty description="任务不存在" />;

  const filteredMatches: Match[] = selectedTypes.length > 0
    ? task.matches.filter((m: Match) => selectedTypes.includes(m.type))
    : task.matches;

  const matchesByLine = new Map<number, Match[]>();
  for (const match of filteredMatches) {
    if (!matchesByLine.has(match.line)) {
      matchesByLine.set(match.line, []);
    }
    matchesByLine.get(match.line)!.push(match);
  }

  const renderHighlightedLine = (lineText: string, lineNum: number) => {
    const lineMatches = matchesByLine.get(lineNum);
    if (!lineMatches || lineMatches.length === 0) {
      return <span>{lineText}</span>;
    }

    const sorted = [...lineMatches].sort((a, b) => a.column - b.column);
    const parts: JSX.Element[] = [];
    let lastEnd = 0;

    for (let i = 0; i < sorted.length; i++) {
      const match = sorted[i];
      if (match.column > lastEnd) {
        parts.push(<span key={`t${i}`}>{lineText.slice(lastEnd, match.column)}</span>);
      }

      const highlightClass = `pii-highlight-${match.sensitivity}`;
      parts.push(
        <Popover
          key={`m${i}`}
          content={
            <div style={{ maxWidth: 300 }}>
              <p><strong>类型:</strong> {match.ruleName}</p>
              <p><strong>敏感度:</strong> <Tag color={SENSITIVITY_COLORS[match.sensitivity]}>{SENSITIVITY_LABELS[match.sensitivity]}</Tag></p>
              <p><strong>原始值:</strong> <code>{match.value}</code></p>
              <p><strong>脱敏值:</strong> <code>{match.masked}</code></p>
            </div>
          }
          title="敏感信息详情"
        >
          <span className={highlightClass}>
            {lineText.slice(match.column, match.column + match.length)}
          </span>
        </Popover>
      );
      lastEnd = match.column + match.length;
    }

    if (lastEnd < lineText.length) {
      parts.push(<span key="end">{lineText.slice(lastEnd)}</span>);
    }

    return <>{parts}</>;
  };

  const typeOptions = Object.entries(PII_TYPE_LABELS).map(([value, label]) => ({ value, label }));

  const LogLine = ({ index, style }: { index: number; style: any }) => (
    <div style={style} className="log-line">
      <span className="line-number">{index + 1}</span>
      {renderHighlightedLine(fileContent[index] || '', index + 1)}
    </div>
  );

  return (
    <div>
      <AntRow gutter={16}>
        <Col span={18}>
          <Card
            title="检测结果"
            extra={
              <Space>
                <Select
                  mode="multiple"
                  placeholder="筛选类型"
                  style={{ minWidth: 200 }}
                  options={typeOptions}
                  value={selectedTypes}
                  onChange={setSelectedTypes}
                  allowClear
                />
                {task.status === 'completed' && (
                  <Button icon={<DownloadOutlined />} onClick={() => downloadReport(task.id)}>
                    导出报告
                  </Button>
                )}
                <Button icon={<ReloadOutlined />} onClick={fetchTask}>刷新</Button>
              </Space>
            }
          >
            {task.status !== 'completed' ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <Spin size="large" />
                <p style={{ marginTop: 16 }}>正在检测中...</p>
              </div>
            ) : fileContent.length > 0 ? (
              <div style={{ border: '1px solid #f0f0f0', borderRadius: 4 }}>
                <List
                  ref={listRef}
                  height={600}
                  itemCount={fileContent.length}
                  itemSize={20}
                  width="100%"
                >
                  {LogLine}
                </List>
              </div>
            ) : (
              <Empty description="无文件内容" />
            )}
          </Card>
        </Col>
        <Col span={6}>
          <Card title="检测摘要" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="状态">
                <Tag color={task.status === 'completed' ? 'success' : 'processing'}>
                  {task.status === 'completed' ? '已完成' : '检测中'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="总行数">{task.totalLines?.toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="发现数量">
                <span style={{ color: '#f5222d', fontWeight: 600 }}>{task.totalMatches}</span>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {task.summary && Object.keys(task.summary).length > 0 && (
            <Card title="类型统计" size="small" style={{ marginTop: 16 }}>
              {Object.entries(task.summary)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .map(([type, count]) => (
                  <div key={type} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                    <Tag>{(PII_TYPE_LABELS as any)[type] || type}</Tag>
                    <Badge count={count as number} style={{ backgroundColor: '#f5222d' }} />
                  </div>
                ))}
            </Card>
          )}

          {filteredMatches.length > 0 && (
            <Card title="匹配列表" size="small" style={{ marginTop: 16, maxHeight: 300, overflow: 'auto' }}>
              {filteredMatches.slice(0, 50).map((match: Match, idx: number) => (
                <div
                  key={idx}
                  style={{ padding: '4px 0', borderBottom: '1px solid #f5f5f5', cursor: 'pointer', fontSize: 12 }}
                  onClick={() => {
                    listRef.current?.scrollToItem(match.line - 1, 'center');
                  }}
                >
                  <Tag color={SENSITIVITY_COLORS[match.sensitivity]} style={{ fontSize: 11 }}>
                    {match.ruleName}
                  </Tag>
                  <span style={{ color: '#666' }}>行 {match.line}</span>
                  <div style={{ color: '#999', marginTop: 2 }}>{match.masked}</div>
                </div>
              ))}
              {filteredMatches.length > 50 && (
                <div style={{ textAlign: 'center', color: '#999', padding: 8 }}>
                  还有 {filteredMatches.length - 50} 条...
                </div>
              )}
            </Card>
          )}
        </Col>
      </AntRow>
    </div>
  );
}
