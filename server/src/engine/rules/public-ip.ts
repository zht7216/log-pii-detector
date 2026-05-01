import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

const PRIVATE_RANGES = [
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[01])\./,
  /^192\.168\./,
  /^127\./,
  /^0\./,
  /^169\.254\./,
  /^224\./,
  /^255\./,
];

export const publicIpRule: InternalDetectionRule = {
  type: PIIType.PUBLIC_IP,
  name: '公网IP地址',
  sensitivity: SensitivityLevel.LOW,
  patterns: [
    /\b(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\b/g,
  ],
  validator: (match: string) => {
    if (PRIVATE_RANGES.some(range => range.test(match))) return false;
    const parts = match.split('.').map(Number);
    return parts.every(p => p >= 0 && p <= 255);
  },
  description: '检测公网IPv4地址，排除内网保留地址段',
};
