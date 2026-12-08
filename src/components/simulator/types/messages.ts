import { SIMULATOR_ACTIONS } from './actions';

export type MessageDirection = 'incoming' | 'outgoing';
export type ReadStatus = 'sent' | 'delivered' | 'read';

interface BaseMessage {
  id: string;
  direction: MessageDirection;
  timestamp: string; // HH:mm
  readStatus?: ReadStatus; // only for outgoing
}

export interface TextMessage extends BaseMessage {
  type: 'text';
  body: string;
}

export interface ImageMessage extends BaseMessage {
  type: 'image';
  imageUrl: string;
  caption?: string;
}

export interface ButtonOption {
  id: string;
  label: string;
}

export interface ButtonMessage extends BaseMessage {
  type: 'button';
  body: string;
  footer?: string;
  buttons: ButtonOption[]; // max 3
}

export interface ListSection {
  title: string;
  rows: { id: string; title: string; description?: string }[];
}

export interface ListMessage extends BaseMessage {
  type: 'list';
  body: string;
  footer?: string;
  buttonText: string;
  sections: ListSection[];
}

export interface FormField {
  id: string;
  type: 'text' | 'number' | 'select' | 'date';
  label: string;
  required?: boolean;
  options?: { value: string; label: string }[];
}

export interface FormScreen {
  id: string;
  title: string;
  fields: FormField[];
}

export interface FormMessage extends BaseMessage {
  type: 'form';
  body: string;
  buttonText: string;
  screens: FormScreen[];
}

export interface MenuOption {
  number: number;
  label: string;
  id: string;
}

export interface MenuMessage extends BaseMessage {
  type: 'menu';
  body: string;
  options: MenuOption[];
}

export interface ProductMessage extends BaseMessage {
  type: 'product';
  productName: string;
  price: string;
  imageUrl: string;
  description?: string;
}

export interface CallToActionAction {
  title: string;
  url: string;
}

export interface CallToActionMessage extends BaseMessage {
  type: 'call_to_action';
  body: string;
  actions: CallToActionAction[];
}

export interface ActionPromptMessage extends BaseMessage {
  type: 'action_prompt';
  action: string;
  label: string;
}

export interface SystemMessage {
  id: string;
  type: 'system';
  body: string;
}

export type ChatMessage =
  | TextMessage
  | ImageMessage
  | ButtonMessage
  | ListMessage
  | FormMessage
  | MenuMessage
  | ProductMessage
  | CallToActionMessage
  | ActionPromptMessage
  | SystemMessage;

export type InteractiveMessage = ButtonMessage | ListMessage | FormMessage | MenuMessage | CallToActionMessage;

// --- Backend outbound message format ---

export interface OutboundMessage {
  body: string | null;
  media_urls: string[] | null;
  extra: OutboundExtra | null;
}

type OutboundExtra =
  | { type: 'quick_reply'; body?: string; actions: { title: string; id: string }[]; action?: string }
  | { type: 'list_picker'; body?: string; button: string; items: { id: string; item: string; description?: string }[]; action?: string }
  | { type: 'call_to_action'; body?: string; actions: { title: string; url: string }[]; action?: string }
  | { type: 'catalog'; catalog_id: string; body?: string; title: string; subtitle?: string; items: { id: string; section_title?: string }[]; action?: string }
  | { action: string };

function nowTimestamp(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function makeActionPrompt(action: string): ActionPromptMessage | null {
  const def = SIMULATOR_ACTIONS[action];
  if (!def) return null;
  return {
    id: `action-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'action_prompt',
    direction: 'outgoing',
    timestamp: nowTimestamp(),
    action,
    label: def.label,
  };
}

export interface MappedOutbound {
  message: ChatMessage | null;
  action?: string;
}

export function mapOutboundToMessage(outbound: OutboundMessage): MappedOutbound {
  const ts = nowTimestamp();
  const base = {
    id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    direction: 'incoming' as const,
    timestamp: ts,
  };

  if (outbound.extra) {
    // Standalone action (no type field)
    if (!('type' in outbound.extra)) {
      return {
        message: outbound.body ? { ...base, type: 'text', body: outbound.body } : null,
        action: outbound.extra.action,
      };
    }

    const extraAction = outbound.extra.action;
    let message: ChatMessage;

    switch (outbound.extra.type) {
      case 'quick_reply':
        message = {
          ...base,
          type: 'button',
          body: outbound.body ?? outbound.extra.body ?? '',
          buttons: outbound.extra.actions.map((a) => ({ id: a.id, label: a.title })),
        };
        break;

      case 'list_picker':
        message = {
          ...base,
          type: 'list',
          body: outbound.body ?? outbound.extra.body ?? '',
          buttonText: outbound.extra.button,
          sections: [
            {
              title: 'Opciones',
              rows: outbound.extra.items.map((item) => ({
                id: item.id,
                title: item.item,
                description: item.description,
              })),
            },
          ],
        };
        break;

      case 'call_to_action':
        message = {
          ...base,
          type: 'call_to_action',
          body: outbound.body ?? outbound.extra.body ?? '',
          actions: outbound.extra.actions,
        };
        break;

      case 'catalog':
        message = {
          ...base,
          type: 'product',
          productName: outbound.extra.title,
          price: '',
          imageUrl: '',
          description: outbound.extra.subtitle ?? outbound.body ?? '',
        };
        break;

      default:
        message = { ...base, type: 'text', body: outbound.body ?? '' };
    }

    return { message, action: extraAction };
  }

  // Media message
  if (outbound.media_urls && outbound.media_urls.length > 0) {
    return {
      message: {
        ...base,
        type: 'image',
        imageUrl: outbound.media_urls[0],
        caption: outbound.body ?? undefined,
      },
    };
  }

  // Plain text
  return {
    message: { ...base, type: 'text', body: outbound.body ?? '' },
  };
}
