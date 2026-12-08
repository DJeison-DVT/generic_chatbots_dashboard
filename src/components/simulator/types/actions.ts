import type { ChatMessage } from './messages';

export interface SimulatorAction {
  label: string;
  sendPayload: () => Record<string, unknown>;
  replyMessage: () => Omit<ChatMessage, 'id' | 'direction' | 'timestamp' | 'readStatus'>;
}

const PLACEHOLDER_IMAGE = 'https://placehold.co/600x800/e2e8f0/64748b?text=Foto+simulada';

export const SIMULATOR_ACTIONS: Record<string, SimulatorAction> = {
  require_photo: {
    label: 'Envia una imagen 📷',
    sendPayload: () => ({
      body_content: '',
      media_urls: [PLACEHOLDER_IMAGE],
      message_type: 'image',
    }),
    replyMessage: () => ({
      type: 'image' as const,
      imageUrl: PLACEHOLDER_IMAGE,
      caption: 'Foto simulada',
    }),
  },
};
