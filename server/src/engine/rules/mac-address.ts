import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const macAddressRule: InternalDetectionRule = {
  type: PIIType.MAC_ADDRESS,
  name: 'MAC地址',
  sensitivity: SensitivityLevel.LOW,
  patterns: [
    /\b(?:[0-9A-Fa-f]{2}[:\-]){5}[0-9A-Fa-f]{2}\b/g,
  ],
  description: '检测MAC地址',
};
