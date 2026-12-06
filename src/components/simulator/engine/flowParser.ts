import type { FlowDefinition, FlowNode } from '../types/flow';

export interface ParsedFlow {
  definition: FlowDefinition;
  nodeMap: Map<string, FlowNode>;
}

export function parseFlow(definition: FlowDefinition): ParsedFlow {
  const nodeMap = new Map<string, FlowNode>();

  for (const node of definition.nodes) {
    if (nodeMap.has(node.id)) {
      console.warn(`Duplicate node ID: ${node.id}`);
    }
    nodeMap.set(node.id, node);
  }

  // Validate start node exists
  if (!nodeMap.has(definition.startNodeId)) {
    throw new Error(`Start node "${definition.startNodeId}" not found in flow`);
  }

  // Validate all references
  for (const node of definition.nodes) {
    if (node.type === 'message' && node.next && !nodeMap.has(node.next)) {
      console.warn(`Node "${node.id}" references missing next node "${node.next}"`);
    }
    if (node.type === 'condition') {
      for (const branch of node.branches) {
        if (!nodeMap.has(branch.nextNodeId)) {
          console.warn(`Condition "${node.id}" branch references missing node "${branch.nextNodeId}"`);
        }
      }
      if (!nodeMap.has(node.defaultNextNodeId)) {
        console.warn(`Condition "${node.id}" default references missing node "${node.defaultNextNodeId}"`);
      }
    }
    if (node.type === 'delay' && !nodeMap.has(node.next)) {
      console.warn(`Delay "${node.id}" references missing next node "${node.next}"`);
    }
  }

  return { definition, nodeMap };
}
