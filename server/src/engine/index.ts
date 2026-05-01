import { RuleRegistry } from './rule-registry';
import { Detector } from './detector';
import { allRules } from './rules';

export function createDetector(): Detector {
  const registry = new RuleRegistry();
  registry.registerAll(allRules);
  return new Detector(registry);
}

export { Detector } from './detector';
export { RuleRegistry } from './rule-registry';
