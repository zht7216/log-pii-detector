import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { PIIType, SensitivityLevel } from '../../../shared/types';
import { RuleRegistry } from './rule-registry';
import { InternalMatch } from './types';

export interface DetectionProgress {
  processedLines: number;
  matchesFound: number;
}

export class Detector {
  private registry: RuleRegistry;
  private onProgress?: (progress: DetectionProgress) => void;

  constructor(registry: RuleRegistry) {
    this.registry = registry;
  }

  setProgressCallback(cb: (progress: DetectionProgress) => void) {
    this.onProgress = cb;
  }

  async detectFile(filePath: string): Promise<{ matches: InternalMatch[]; totalLines: number }> {
    const rl = createInterface({
      input: createReadStream(filePath, { encoding: 'utf-8' }),
      crlfDelay: Infinity,
    });

    let lineNumber = 0;
    const matches: InternalMatch[] = [];

    for await (const line of rl) {
      lineNumber++;
      const lineMatches = this.detectLine(line, lineNumber);
      matches.push(...lineMatches);

      if (lineNumber % 100 === 0 && this.onProgress) {
        this.onProgress({ processedLines: lineNumber, matchesFound: matches.length });
      }
    }

    if (this.onProgress) {
      this.onProgress({ processedLines: lineNumber, matchesFound: matches.length });
    }

    return { matches, totalLines: lineNumber };
  }

  detectLine(line: string, lineNumber: number): InternalMatch[] {
    const matches: InternalMatch[] = [];
    const rules = this.registry.getAll();

    for (const rule of rules) {
      for (const pattern of rule.patterns) {
        const regex = new RegExp(pattern.source, pattern.flags);
        let regexMatch: RegExpExecArray | null;

        while ((regexMatch = regex.exec(line)) !== null) {
          const value = regexMatch[1] || regexMatch[0];
          const fullMatch = regexMatch[0];

          if (rule.validator && !rule.validator(value, line)) {
            continue;
          }

          matches.push({
            type: rule.type,
            sensitivity: rule.sensitivity,
            value,
            masked: this.maskValue(value, rule.type),
            line: lineNumber,
            column: regexMatch.index,
            length: fullMatch.length,
            context: line.substring(
              Math.max(0, regexMatch.index - 30),
              Math.min(line.length, regexMatch.index + fullMatch.length + 30)
            ),
            ruleName: rule.name,
          });
        }
      }
    }

    return this.deduplicateMatches(matches);
  }

  private maskValue(value: string, type: PIIType): string {
    switch (type) {
      case PIIType.PHONE:
        return value.slice(0, 3) + '****' + value.slice(-4);
      case PIIType.EMAIL: {
        const [local, domain] = value.split('@');
        return local.slice(0, 2) + '***@' + domain;
      }
      case PIIType.ID_CARD:
        return value.slice(0, 6) + '********' + value.slice(-4);
      case PIIType.PASSWORD:
        return '******';
      case PIIType.TOKEN:
      case PIIType.APP_SECRET:
        return value.slice(0, 6) + '...' + value.slice(-4);
      case PIIType.CHINESE_NAME:
        return value[0] + '*'.repeat(value.length - 1);
      case PIIType.PUBLIC_IP: {
        const parts = value.split('.');
        return parts[0] + '.' + parts[1] + '.*.*';
      }
      case PIIType.MAC_ADDRESS:
        return value.slice(0, 8) + ':XX:XX:XX';
      case PIIType.COORDINATES:
        return value.replace(/\d/g, (_, i) => i < 4 ? _ : '*');
      case PIIType.VIN:
        return value.slice(0, 3) + '***********' + value.slice(-3);
      case PIIType.LICENSE_PLATE:
        return value.slice(0, 2) + '***' + value.slice(-2);
      default:
        return '***';
    }
  }

  private deduplicateMatches(matches: InternalMatch[]): InternalMatch[] {
    if (matches.length <= 1) return matches;

    matches.sort((a, b) => a.column - b.column);

    const result: InternalMatch[] = [];
    for (const match of matches) {
      const overlapping = result.find(
        r => match.column < r.column + r.length && match.column + match.length > r.column
      );

      if (!overlapping) {
        result.push(match);
      } else {
        const sensitivityRank = { high: 3, medium: 2, low: 1 };
        if (
          match.length > overlapping.length ||
          sensitivityRank[match.sensitivity] > sensitivityRank[overlapping.sensitivity]
        ) {
          const idx = result.indexOf(overlapping);
          result[idx] = match;
        }
      }
    }

    return result;
  }
}
