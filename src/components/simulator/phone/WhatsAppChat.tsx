import { useState, useCallback } from 'react';
import type { ChatMessage, ListSection, FormScreen } from '../types/messages';
import type { UserAction } from '../types/simulator';
import StatusBar from './StatusBar';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInputBar from './MessageInputBar';
import ListPickerOverlay from './messages/ListPickerOverlay';
import FormOverlay from './messages/FormOverlay';

export type OverlayState =
  | { type: 'none' }
  | { type: 'list'; messageId: string; sections: ListSection[]; buttonText: string }
  | { type: 'form'; messageId: string; screens: FormScreen[] };

interface WhatsAppChatProps {
  messages: ChatMessage[];
  contactName: string;
  contactAvatar?: string;
  isTyping: boolean;
  onUserAction: (action: UserAction) => void;
  onSendText: (text: string) => void;
}

export default function WhatsAppChat({
  messages,
  contactName,
  contactAvatar,
  isTyping,
  onUserAction,
  onSendText,
}: WhatsAppChatProps) {
  const [overlay, setOverlay] = useState<OverlayState>({ type: 'none' });

  const openOverlay = useCallback((o: OverlayState) => setOverlay(o), []);
  const closeOverlay = useCallback(() => setOverlay({ type: 'none' }), []);

  const handleListSelect = useCallback(
    (rowId: string, label: string) => {
      if (overlay.type === 'list') {
        onUserAction({ type: 'list_select', messageId: overlay.messageId, rowId, label });
        closeOverlay();
      }
    },
    [overlay, onUserAction, closeOverlay],
  );

  const handleFormSubmit = useCallback(
    (data: Record<string, string>) => {
      if (overlay.type === 'form') {
        onUserAction({ type: 'form_submit', messageId: overlay.messageId, data });
        closeOverlay();
      }
    },
    [overlay, onUserAction, closeOverlay],
  );

  return (
    <div className="relative flex flex-col h-full">
      <StatusBar />
      <ChatHeader contactName={contactName} contactAvatar={contactAvatar} />

      <MessageList messages={messages} isTyping={isTyping} onUserAction={onUserAction} onOpenOverlay={openOverlay} />

      <MessageInputBar onSendText={onSendText} />

      {/* Overlays render here — inside the relative container, covering the full phone screen */}
      {overlay.type === 'list' && (
        <ListPickerOverlay
          sections={overlay.sections}
          buttonText={overlay.buttonText}
          onSelect={handleListSelect}
          onClose={closeOverlay}
        />
      )}
      {overlay.type === 'form' && (
        <FormOverlay
          screens={overlay.screens}
          onSubmit={handleFormSubmit}
          onClose={closeOverlay}
        />
      )}
    </div>
  );
}
