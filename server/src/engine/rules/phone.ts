import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const phoneRule: InternalDetectionRule = {
  type: PIIType.PHONE,
  name: '电话号码',
  sensitivity: SensitivityLevel.MEDIUM,
  patterns: [
    /\b1[3-9]\d{9}\b/g,
    /\b0\d{2,3}[\-]?\d{7,8}\b/g,
    /\b(?:\+86[\-\s]?)1[3-9]\d{9}\b/g,
  ],
  description: '检测中国手机号和固定电话号码',
};
