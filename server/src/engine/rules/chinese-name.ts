import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';
import { SURNAMES } from '../dictionaries/surnames';

export const chineseNameRule: InternalDetectionRule = {
  type: PIIType.CHINESE_NAME,
  name: '姓名',
  sensitivity: SensitivityLevel.MEDIUM,
  patterns: [
    /(?:用户|客户|姓名|联系人|收件人|发件人|操作人|申请人|负责人|业主|车主|驾驶员|当事人|报案人|投保人|被保险人)\s*[=:：]\s*['"]?([一-龥]{2,4})['"]?/g,
    /(?:"name"|'name'|name|user_name|username|real_?name|true_?name)\s*[=:]\s*['"]?([一-龥]{2,4})['"]?/gi,
  ],
  validator: (match: string) => {
    const name = match.replace(/['"=:\s]/g, '');
    if (name.length < 2 || name.length > 4) return false;
    return SURNAMES.has(name[0]);
  },
  description: '基于常用姓氏词典+上下文关键词检测中文姓名',
};
