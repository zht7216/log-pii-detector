import { PIIType, SensitivityLevel } from '../../../shared/types';

export interface InternalDetectionRule {
  type: PIIType;
  name: string;
  sensitivity: SensitivityLevel;
  patterns: RegExp[];
  validator?: (match: string, context: string) => boolean;
  description: string;
}

export interface InternalMatch {
  type: PIIType;
  sensitivity: SensitivityLevel;
  value: string;
  masked: string;
  line: number;
  column: number;
  length: number;
  context: string;
  ruleName: string;
}
