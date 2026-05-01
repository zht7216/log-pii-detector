import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const coordinatesRule: InternalDetectionRule = {
  type: PIIType.COORDINATES,
  name: '经纬度',
  sensitivity: SensitivityLevel.MEDIUM,
  patterns: [
    /[-+]?\d{1,3}\.\d{4,}\s*[,，]\s*[-+]?\d{1,3}\.\d{4,}/g,
    /(?:lat|latitude|纬度)\s*[=:：]\s*([-+]?\d{1,2}\.\d{4,})/gi,
    /(?:lng|lon|longitude|经度)\s*[=:：]\s*([-+]?\d{1,3}\.\d{4,})/gi,
  ],
  validator: (match: string) => {
    const parts = match.split(/[,，]/).map(s => parseFloat(s.trim()));
    if (parts.length === 2) {
      const [a, b] = parts;
      const validAsLatLng = (Math.abs(a) <= 90 && Math.abs(b) <= 180);
      const validAsLngLat = (Math.abs(a) <= 180 && Math.abs(b) <= 90);
      return validAsLatLng || validAsLngLat;
    }
    const val = parseFloat(match);
    return !isNaN(val) && Math.abs(val) <= 180;
  },
  description: '检测经纬度坐标',
};
