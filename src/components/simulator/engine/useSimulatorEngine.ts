import { useState, useCallback, useEffect, useRef } from 'react';
import type { ChatMessage } from '../types/messages';
import type { SimulatorState, UserAction } from '../types/simulator';
import { mapOutboundToMessage, type OutboundMessage } from '../types/messages';
import settings from '../../../settings';

const TYPING_DELAY_MIN = 600;
const TYPING_DELAY_MAX = 1200;
const RECONNECT_DELAY = 2000;

function randomDelay() {
  return TYPING_DELAY_MIN + Math.random() * (TYPING_DELAY_MAX - TYPING_DELAY_MIN);
}

function deriveWsUrl(flowName: string): string {
  const wsBase = settings.apiUrl.replace(/^http/, 'ws');
  return `${wsBase}/ws/simulator/${flowName}`;
}

function createInitialState(): SimulatorState {
  return {
    messages: [],
    isWaitingForInput: false,
    isComplete: false,
    isTyping: false,
    connectionStatus: 'disconnected',
    error: null,
  };
}

export function useSimulatorEngine(flowName: string) {
  const [state, setState] = useState<SimulatorState>(createInitialState);
  const wsRef = useRef<WebSocket | null>(null);
  const fromIdRef = useRef<string>(crypto.randomUUID());
  const messageQueueRef = useRef<ChatMessage[]>([]);
  const processingRef = useRef(false);
  const cancelledRef = useRef(false);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Process queued messages one by one with typing delay
  const processQueue = useCallback(() => {
    if (cancelledRef.current) return;
    if (processingRef.current) return;
    if (messageQueueRef.current.length === 0) {
      setState((prev) => ({ ...prev, isTyping: false, isWaitingForInput: true }));
      return;
    }

    processingRef.current = true;
    setState((prev) => ({ ...prev, isTyping: true }));

    const delay = randomDelay();
    setTimeout(() => {
      if (cancelledRef.current) {
        processingRef.current = false;
        return;
      }
      const msg = messageQueueRef.current.shift();
      if (msg) {
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, msg],
          isTyping: messageQueueRef.current.length > 0,
          isWaitingForInput: messageQueueRef.current.length === 0,
        }));
      }
      processingRef.current = false;

      if (messageQueueRef.current.length > 0) {
        requestAnimationFrame(() => processQueue());
      }
    }, delay);
  }, []);

  const connectWs = useCallback(
    (cancelled: { current: boolean }) => {
      if (!flowName) return;

      const url = deriveWsUrl(flowName);
      setState((prev) => ({ ...prev, connectionStatus: 'connecting', error: null }));

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled.current) {
          ws.close();
          return;
        }
        setState((prev) => ({ ...prev, connectionStatus: 'connected' }));
        ws.send(
          JSON.stringify({
            from_id: fromIdRef.current,
            body_content: '',
          }),
        );
      };

      ws.onmessage = (event) => {
        if (cancelled.current) return;
        try {
          const outbound: OutboundMessage = JSON.parse(event.data);
          const chatMsg = mapOutboundToMessage(outbound);
          messageQueueRef.current.push(chatMsg);
          processQueue();
        } catch (err) {
          console.error('Failed to parse WS message:', err);
        }
      };

      ws.onclose = (event) => {
        if (cancelled.current) return;
        wsRef.current = null;

        // Terminal error codes — don't reconnect
        if (event.code === 4004) {
          setState((prev) => ({
            ...prev,
            connectionStatus: 'error',
            error: `Flujo "${flowName}" no encontrado`,
            isComplete: true,
          }));
          return;
        }
        if (event.code === 4000) {
          setState((prev) => ({
            ...prev,
            connectionStatus: 'error',
            error: 'Falta from_id en mensaje de inicio',
            isComplete: true,
          }));
          return;
        }

        // Normal close (1000) — flow ended on the server side
        if (event.code === 1000) {
          setState((prev) => ({
            ...prev,
            connectionStatus: 'disconnected',
            isComplete: true,
          }));
          return;
        }

        // Unexpected close — try to reconnect
        setState((prev) => ({
          ...prev,
          connectionStatus: 'connecting',
          error: 'Conexion perdida, reconectando...',
        }));
        reconnectTimerRef.current = setTimeout(() => {
          if (!cancelled.current) {
            connectWs(cancelled);
          }
        }, RECONNECT_DELAY);
      };

      ws.onerror = () => {
        if (cancelled.current) return;
        // onerror is always followed by onclose, so just log here
        console.warn('WebSocket error on', url);
      };
    },
    [flowName, processQueue],
  );

  // Connect on mount, reconnect on flowName change
  useEffect(() => {
    const cancelled = { current: false };
    cancelledRef.current = false;
    connectWs(cancelled);

    return () => {
      cancelled.current = true;
      cancelledRef.current = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
      messageQueueRef.current = [];
      processingRef.current = false;
    };
  }, [connectWs]);

  const sendMessage = useCallback((bodyContent: string): boolean => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ body_content: bodyContent }));
      return true;
    }
    return false;
  }, []);

  const handleUserAction = useCallback(
    (action: UserAction) => {
      if (action.type === 'cta_click') {
        window.open(action.url, '_blank');
        return;
      }

      let bodyContent = '';
      let replyText = '';

      switch (action.type) {
        case 'button_reply':
          bodyContent = action.buttonId;
          replyText = action.label;
          break;
        case 'list_select':
          bodyContent = action.rowId;
          replyText = action.label;
          break;
        case 'menu_select':
          bodyContent = action.optionId;
          replyText = action.label;
          break;
        case 'form_submit':
          bodyContent = 'Formulario enviado';
          replyText = 'Formulario enviado';
          break;
        case 'text_input':
          bodyContent = action.text;
          replyText = action.text;
          break;
      }

      // Always show the user message bubble
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        type: 'text',
        direction: 'outgoing',
        body: replyText,
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }),
        readStatus: 'read',
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMessage],
        isWaitingForInput: false,
      }));

      // Try to send — if WS is dead, the message still appears in the chat
      if (!sendMessage(bodyContent)) {
        setState((prev) => ({
          ...prev,
          error: 'No se pudo enviar — sin conexion',
        }));
      }
    },
    [sendMessage],
  );

  const reset = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close();
      wsRef.current = null;
    }
    messageQueueRef.current = [];
    processingRef.current = false;

    fromIdRef.current = crypto.randomUUID();
    cancelledRef.current = false;
    setState(createInitialState());

    const cancelled = { current: false };
    setTimeout(() => connectWs(cancelled), 0);
  }, [connectWs]);

  return {
    state,
    handleUserAction,
    reset,
    contactName: flowName || 'Bot',
  };
}
