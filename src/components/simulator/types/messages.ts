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
  | SystemMessage;

export type InteractiveMessage = ButtonMessage | ListMessage | FormMessage | MenuMessage;
