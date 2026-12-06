import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../types/messages';
import type { UserAction } from '../types/simulator';
import type { OverlayState } from './WhatsAppChat';
import { ScrollArea } from '../../ui/scroll-area';
import SystemMessage from './messages/SystemMessage';
import TextBubble from './messages/TextBubble';
import ImageBubble from './messages/ImageBubble';
import ButtonMessageBubble from './messages/ButtonMessage';
import ListMessageBubble from './messages/ListMessage';
import MenuMessageBubble from './messages/MenuMessage';
import FormMessageBubble from './messages/FormMessage';
import ProductMessageBubble from './messages/ProductMessage';

interface MessageListProps {
  messages: ChatMessage[];
  onUserAction: (action: UserAction) => void;
  onOpenOverlay: (overlay: OverlayState) => void;
}

export default function MessageList({ messages, onUserAction, onOpenOverlay }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <ScrollArea
      className="flex-1"
      style={{
        backgroundColor: '#ECE5DD',
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4ccb5' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}
    >
      <div className="py-2">
        {messages.map((msg, i) => (
          <div
            key={msg.id}
            className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both"
            style={{ animationDelay: `${Math.min(i * 80, 400)}ms` }}
          >
            <MessageRenderer message={msg} onUserAction={onUserAction} onOpenOverlay={onOpenOverlay} />
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}

function MessageRenderer({
  message,
  onUserAction,
  onOpenOverlay,
}: {
  message: ChatMessage;
  onUserAction: (action: UserAction) => void;
  onOpenOverlay: (overlay: OverlayState) => void;
}) {
  switch (message.type) {
    case 'system':
      return <SystemMessage message={message} />;
    case 'text':
      return <TextBubble message={message} />;
    case 'image':
      return <ImageBubble message={message} />;
    case 'button':
      return <ButtonMessageBubble message={message} onUserAction={onUserAction} />;
    case 'list':
      return <ListMessageBubble message={message} onOpenOverlay={onOpenOverlay} />;
    case 'menu':
      return <MenuMessageBubble message={message} onUserAction={onUserAction} />;
    case 'form':
      return <FormMessageBubble message={message} onOpenOverlay={onOpenOverlay} />;
    case 'product':
      return <ProductMessageBubble message={message} />;
    default:
      return null;
  }
}
