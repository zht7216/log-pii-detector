import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const passwordRule: InternalDetectionRule = {
  type: PIIType.PASSWORD,
  name: '密码',
  sensitivity: SensitivityLevel.HIGH,
  patterns: [
    /(?:password|passwd|pwd|pass_word|user_pass|login_pass)\s*[=:]\s*['"]?([^\s'"&,;}{)(\]]{4,})['"]?/gi,
    /(?:密码|口令)\s*[=:：]\s*['"]?([^\s'"&,;}{)(\]]{4,})['"]?/g,
  ],
  validator: (match: string) => {
    const placeholders = ['null', 'none', 'undefined', '****', 'xxxx', 'empty', 'blank'];
    return !placeholders.includes(match.toLowerCase());
  },
  description: '检测日志中的密码字段',
};
