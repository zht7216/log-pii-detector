import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const tokenRule: InternalDetectionRule = {
  type: PIIType.TOKEN,
  name: 'Token',
  sensitivity: SensitivityLevel.HIGH,
  patterns: [
    /\beyJ[A-Za-z0-9_\-]+\.eyJ[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+\b/g,
    /Bearer\s+[A-Za-z0-9._~+\/\-=]{20,}/g,
    /(?:token|access_token|refresh_token|auth_token)\s*[=:]\s*['"]?([A-Za-z0-9._~+\/\-=]{20,})['"]?/gi,
  ],
  description: '检测JWT Token、Bearer Token和其他认证Token',
};
