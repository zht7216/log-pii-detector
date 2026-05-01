import { PIIType, SensitivityLevel } from '../../../shared/types';

export const PII_TYPE_LABELS: Record<PIIType, string> = {
  [PIIType.CHINESE_NAME]: '姓名',
  [PIIType.PUBLIC_IP]: '公网IP',
  [PIIType.EMAIL]: '邮箱',
  [PIIType.PHONE]: '电话',
  [PIIType.ID_CARD]: '身份证',
  [PIIType.MAC_ADDRESS]: 'MAC地址',
  [PIIType.TOKEN]: 'Token',
  [PIIType.APP_SECRET]: 'Secret',
  [PIIType.PASSWORD]: '密码',
  [PIIType.COORDINATES]: '经纬度',
  [PIIType.VIN]: 'VIN号',
  [PIIType.LICENSE_PLATE]: '车牌号',
};

export const PII_TYPE_COLORS: Record<PIIType, string> = {
  [PIIType.CHINESE_NAME]: '#722ed1',
  [PIIType.PUBLIC_IP]: '#1890ff',
  [PIIType.EMAIL]: '#13c2c2',
  [PIIType.PHONE]: '#52c41a',
  [PIIType.ID_CARD]: '#f5222d',
  [PIIType.MAC_ADDRESS]: '#2f54eb',
  [PIIType.TOKEN]: '#eb2f96',
  [PIIType.APP_SECRET]: '#fa541c',
  [PIIType.PASSWORD]: '#f5222d',
  [PIIType.COORDINATES]: '#faad14',
  [PIIType.VIN]: '#a0d911',
  [PIIType.LICENSE_PLATE]: '#1890ff',
};

export const SENSITIVITY_COLORS: Record<SensitivityLevel, string> = {
  [SensitivityLevel.HIGH]: '#f5222d',
  [SensitivityLevel.MEDIUM]: '#fa8c16',
  [SensitivityLevel.LOW]: '#1890ff',
};

export const SENSITIVITY_LABELS: Record<SensitivityLevel, string> = {
  [SensitivityLevel.HIGH]: '高',
  [SensitivityLevel.MEDIUM]: '中',
  [SensitivityLevel.LOW]: '低',
};
