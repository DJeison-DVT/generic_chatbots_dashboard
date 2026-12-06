import type { ConditionNode } from '../types/flow';

export function evaluateCondition(
  node: ConditionNode,
  variables: Record<string, string | number | boolean>,
): string {
  const value = String(variables[node.variable] ?? '');
  const match = node.branches.find((b) => b.value === value);
  return match ? match.nextNodeId : node.defaultNextNodeId;
}
