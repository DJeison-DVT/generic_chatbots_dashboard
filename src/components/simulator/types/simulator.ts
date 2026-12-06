import type { ChatMessage } from './messages';

export interface SimulatorState {
  messages: ChatMessage[];
  currentNodeId: string | null;
  variables: Record<string, string | number | boolean>;
  isWaitingForInput: boolean;
  history: string[];
  isComplete: boolean;
  isTyping: boolean;
}

export interface ControlPanelState {
  prizeType: string;
  photoLegibility: boolean;
  selectedBranch: string;
  customToggles: Record<string, boolean>;
}

export type UserAction =
  | { type: 'button_reply'; messageId: string; buttonId: string; label: string }
  | { type: 'list_select'; messageId: string; rowId: string; label: string }
  | { type: 'form_submit'; messageId: string; data: Record<string, string> }
  | { type: 'menu_select'; messageId: string; optionId: string; label: string }
  | { type: 'text_input'; text: string };
