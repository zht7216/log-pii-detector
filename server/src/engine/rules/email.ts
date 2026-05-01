import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const emailRule: InternalDetectionRule = {
  type: PIIType.EMAIL,
  name: '电子邮箱',
  sensitivity: SensitivityLevel.MEDIUM,
  patterns: [
    /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g,
  ],
  validator: (match: string) => {
    const domain = match.split('@')[1];
    return domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.');
  },
  description: '检测电子邮箱地址',
};
