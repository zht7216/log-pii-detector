import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

const WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CHECK_CODES = '10X98765432';

function validateChecksum(id: string): boolean {
  const sum = id.slice(0, 17).split('')
    .reduce((acc, ch, i) => acc + parseInt(ch) * WEIGHTS[i], 0);
  const expected = CHECK_CODES[sum % 11];
  return id[17].toUpperCase() === expected;
}

export const idCardRule: InternalDetectionRule = {
  type: PIIType.ID_CARD,
  name: '身份证号',
  sensitivity: SensitivityLevel.HIGH,
  patterns: [
    /\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b/g,
  ],
  validator: (match: string) => {
    return validateChecksum(match);
  },
  description: '检测18位身份证号码，含校验码验证',
};
