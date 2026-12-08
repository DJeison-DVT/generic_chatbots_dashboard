import { useState, useCallback, useEffect, useRef } from 'react';
import type { ChatMessage } from '../types/messages';
import type { SimulatorState, UserAction } from '../types/simulator';
import { mapOutboundToMessage, makeActionPrompt, type OutboundMessage } from '../types/messages';
import { SIMULATOR_ACTIONS } from '../types/actions';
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
    lastPayload: null,
  };
}

export function useSimulatorEngine(flowName: string) {
  const [state, setState] = useState<SimulatorState>(createInitialState);
  const [resetCount, setResetCount] = useState(0);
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
          const raw = JSON.parse(event.data);
          console.log('[Simulator WS] received:', raw);
          setState((prev) => ({ ...prev, lastPayload: raw }));
          const outbound: OutboundMessage = raw;
          const { message, action } = mapOutboundToMessage(outbound);
          if (message) messageQueueRef.current.push(message);
          if (action) {
            const prompt = makeActionPrompt(action);
            if (prompt) messageQueueRef.current.push(prompt);
          }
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

  // Connect on mount, reconnect on flowName change or reset
  useEffect(() => {
    const cancelled = { current: false };
    cancelledRef.current = false;
    messageQueueRef.current = [];
    processingRef.current = false;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectWs, resetCount]);

  const sendWs = useCallback((payload: Record<string, unknown>): boolean => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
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

      // Action prompt — replace the prompt with the actual outgoing content
      if (action.type === 'action_prompt') {
        const def = SIMULATOR_ACTIONS[action.action];
        if (!def) return;

        const reply = def.replyMessage();
        const ts = new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });

        const userMessage: ChatMessage = {
          ...reply,
          id: action.messageId,
          direction: 'outgoing',
          timestamp: ts,
          readStatus: 'read',
        } as ChatMessage;

        setState((prev) => ({
          ...prev,
          messages: prev.messages.map((m) => (m.id === action.messageId ? userMessage : m)),
          isWaitingForInput: false,
        }));

        if (!sendWs(def.sendPayload())) {
          setState((prev) => ({ ...prev, error: 'No se pudo enviar — sin conexion' }));
        }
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

      if (!sendWs({ body_content: bodyContent })) {
        setState((prev) => ({
          ...prev,
          error: 'No se pudo enviar — sin conexion',
        }));
      }
    },
    [sendWs],
  );

  const reset = useCallback(() => {
    fromIdRef.current = crypto.randomUUID();
    setState(createInitialState());
    setResetCount((c) => c + 1);
  }, []);

  return {
    state,
    handleUserAction,
    reset,
    contactName: flowName || 'Bot',
  };
}
