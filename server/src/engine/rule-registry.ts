import { InternalDetectionRule } from './types';

export class RuleRegistry {
  private rules: InternalDetectionRule[] = [];

  register(rule: InternalDetectionRule): void {
    this.rules.push(rule);
  }

  registerAll(rules: InternalDetectionRule[]): void {
    this.rules.push(...rules);
  }

  getAll(): InternalDetectionRule[] {
    return this.rules;
  }
}
