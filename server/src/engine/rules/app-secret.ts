import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const appSecretRule: InternalDetectionRule = {
  type: PIIType.APP_SECRET,
  name: 'App Secret',
  sensitivity: SensitivityLevel.HIGH,
  patterns: [
    /(?:app_?secret|api_?key|secret_?key|client_?secret|private_?key)\s*[=:]\s*['"]?([A-Za-z0-9._~+\/\-=]{16,})['"]?/gi,
    /(?:AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}/g,
  ],
  validator: (match: string) => {
    return match.length >= 16;
  },
  description: '检测API密钥和应用密钥',
};
