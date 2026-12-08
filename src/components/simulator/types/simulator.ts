import type { ChatMessage } from './messages';

export type WsConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface SimulatorState {
  messages: ChatMessage[];
  isWaitingForInput: boolean;
  isComplete: boolean;
  isTyping: boolean;
  connectionStatus: WsConnectionStatus;
  error: string | null;
  lastPayload: Record<string, unknown> | null;
}

export type UserAction =
  | { type: 'button_reply'; messageId: string; buttonId: string; label: string }
  | { type: 'list_select'; messageId: string; rowId: string; label: string }
  | { type: 'form_submit'; messageId: string; data: Record<string, string> }
  | { type: 'menu_select'; messageId: string; optionId: string; label: string }
  | { type: 'text_input'; text: string }
  | { type: 'cta_click'; messageId: string; url: string; label: string }
  | { type: 'action_prompt'; messageId: string; action: string };
