import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const licensePlateRule: InternalDetectionRule = {
  type: PIIType.LICENSE_PLATE,
  name: '车牌号',
  sensitivity: SensitivityLevel.LOW,
  patterns: [
    /[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤川青藏琼宁][A-Z][A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳]/g,
    /[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤川青藏琼宁][A-Z][DF][A-HJ-NP-Z0-9]{5}/g,
  ],
  description: '检测中国车牌号（含新能源车牌）',
};
