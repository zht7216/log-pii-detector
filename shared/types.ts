export enum PIIType {
  CHINESE_NAME = 'chinese_name',
  PUBLIC_IP = 'public_ip',
  EMAIL = 'email',
  PHONE = 'phone',
  ID_CARD = 'id_card',
  MAC_ADDRESS = 'mac_address',
  TOKEN = 'token',
  APP_SECRET = 'app_secret',
  PASSWORD = 'password',
  COORDINATES = 'coordinates',
  VIN = 'vin',
  LICENSE_PLATE = 'license_plate',
}

export enum SensitivityLevel {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export interface DetectionRule {
  type: PIIType;
  name: string;
  sensitivity: SensitivityLevel;
  patterns: RegExp[];
  validator?: (match: string, context: string) => boolean;
  description: string;
}

export interface DetectionMatch {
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

export interface TaskInfo {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  totalFiles: number;
  totalLines: number;
  totalMatches: number;
  errorMessage?: string;
}

export interface TaskFileInfo {
  id: string;
  taskId: string;
  originalName: string;
  fileSize: number;
  totalLines: number;
  processedLines: number;
  status: string;
}

export interface TaskDetail extends TaskInfo {
  files: TaskFileInfo[];
  matches: DetectionMatch[];
  summary: Record<PIIType, number>;
}

export interface StatsData {
  totalTasks: number;
  totalFiles: number;
  totalMatches: number;
  byType: { type: PIIType; name: string; count: number }[];
  bySensitivity: Record<SensitivityLevel, number>;
  trend: { date: string; count: number }[];
}

export interface DetectionReport {
  reportId: string;
  generatedAt: string;
  task: {
    id: string;
    fileName: string;
    uploadTime: string;
    totalLines: number;
  };
  summary: {
    totalMatches: number;
    bySensitivity: Record<SensitivityLevel, number>;
    byType: Record<string, number>;
  };
  matches: DetectionMatch[];
}

export interface ProgressMessage {
  taskId: string;
  fileId: string;
  status: string;
  processedLines: number;
  totalLines: number;
  matchesFound: number;
  percent: number;
}

export const PII_TYPE_NAMES: Record<PIIType, string> = {
  [PIIType.CHINESE_NAME]: '姓名',
  [PIIType.PUBLIC_IP]: '公网IP地址',
  [PIIType.EMAIL]: '电子邮箱',
  [PIIType.PHONE]: '电话号码',
  [PIIType.ID_CARD]: '身份证号',
  [PIIType.MAC_ADDRESS]: 'MAC地址',
  [PIIType.TOKEN]: 'Token',
  [PIIType.APP_SECRET]: 'App Secret',
  [PIIType.PASSWORD]: '密码',
  [PIIType.COORDINATES]: '经纬度',
  [PIIType.VIN]: 'VIN号',
  [PIIType.LICENSE_PLATE]: '车牌号',
};

export const SENSITIVITY_LABELS: Record<SensitivityLevel, string> = {
  [SensitivityLevel.HIGH]: '高',
  [SensitivityLevel.MEDIUM]: '中',
  [SensitivityLevel.LOW]: '低',
};
