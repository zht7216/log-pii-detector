import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

const TRANSLITERATION: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
};

const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

function validateVIN(vin: string): boolean {
  const upper = vin.toUpperCase();
  if (/[IOQ]/.test(upper)) return false;

  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const ch = upper[i];
    const val = /\d/.test(ch) ? parseInt(ch) : (TRANSLITERATION[ch] || 0);
    sum += val * WEIGHTS[i];
  }
  const remainder = sum % 11;
  const check = remainder === 10 ? 'X' : String(remainder);
  return upper[8] === check;
}

export const vinRule: InternalDetectionRule = {
  type: PIIType.VIN,
  name: 'VIN号',
  sensitivity: SensitivityLevel.LOW,
  patterns: [
    /\b[A-HJ-NPR-Z0-9]{17}\b/g,
  ],
  validator: (match: string) => {
    if (/^[0-9]+$/.test(match)) return false;
    if (/^[A-Z]+$/i.test(match)) return false;
    return validateVIN(match);
  },
  description: '检测车辆VIN识别码',
};
