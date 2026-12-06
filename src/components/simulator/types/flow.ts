import type { ChatMessage } from './messages';

export interface FlowDefinition {
  id: string;
  name: string;
  displayName: string;
  version: string;
  metadata: {
    description: string;
    contactName: string;
    contactAvatar?: string;
  };
  variables: Record<string, string | number | boolean>;
  nodes: FlowNode[];
  startNodeId: string;
}

export type FlowNode = MessageNode | ConditionNode | DelayNode | EndNode;

export interface MessageNode {
  type: 'message';
  id: string;
  messages: ChatMessage[];
  awaitUserInput: boolean;
  next?: string;
  responseMap?: Record<string, string>; // option ID -> next node ID
}

export interface ConditionNode {
  type: 'condition';
  id: string;
  variable: string;
  branches: { value: string; nextNodeId: string }[];
  defaultNextNodeId: string;
}

export interface DelayNode {
  type: 'delay';
  id: string;
  durationMs: number;
  next: string;
}

export interface EndNode {
  type: 'end';
  id: string;
}
