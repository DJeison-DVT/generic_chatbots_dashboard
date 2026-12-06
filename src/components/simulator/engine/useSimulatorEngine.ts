import { useState, useCallback, useEffect, useRef } from 'react';
import type { FlowDefinition, FlowNode, MessageNode } from '../types/flow';
import type { ChatMessage } from '../types/messages';
import type { SimulatorState, ControlPanelState, UserAction } from '../types/simulator';
import { parseFlow, type ParsedFlow } from './flowParser';
import { evaluateCondition } from './conditions';

// Static imports for flow JSON files
import examplePrizeFlow from '../flows/example-prize-flow.json';

const flowRegistry: Record<string, FlowDefinition> = {
  'example-prize-flow': examplePrizeFlow as unknown as FlowDefinition,
};

function createInitialState(flow: FlowDefinition): SimulatorState {
  return {
    messages: [],
    currentNodeId: flow.startNodeId,
    variables: { ...flow.variables },
    isWaitingForInput: false,
    history: [],
    isComplete: false,
    isTyping: false,
  };
}

const defaultControlState: ControlPanelState = {
  prizeType: '',
  photoLegibility: true,
  selectedBranch: '',
  customToggles: {},
};

export function useSimulatorEngine(flowName: string) {
  const flowDef = flowRegistry[flowName];
  const parsedRef = useRef<ParsedFlow | null>(null);

  if (flowDef && !parsedRef.current) {
    parsedRef.current = parseFlow(flowDef);
  }

  const [state, setState] = useState<SimulatorState>(() =>
    flowDef ? createInitialState(flowDef) : {
      messages: [],
      currentNodeId: null,
      variables: {},
      isWaitingForInput: false,
      history: [],
      isComplete: false,
      isTyping: false,
    }
  );

  const [controlState, setControlState] = useState<ControlPanelState>(defaultControlState);

  const advance = useCallback(
    (nodeId: string, currentState: SimulatorState): SimulatorState => {
      const parsed = parsedRef.current;
      if (!parsed) return currentState;

      const node: FlowNode | undefined = parsed.nodeMap.get(nodeId);
      if (!node) {
        console.warn(`Node not found: ${nodeId}`);
        return { ...currentState, isComplete: true };
      }

      let newState = {
        ...currentState,
        currentNodeId: nodeId,
        history: [...currentState.history, nodeId],
      };

      switch (node.type) {
        case 'message': {
          const newMessages = node.messages.map((m) => ({ ...m }));
          newState = {
            ...newState,
            messages: [...newState.messages, ...newMessages],
          };

          if (node.awaitUserInput) {
            return { ...newState, isWaitingForInput: true };
          }

          if (node.next) {
            return advance(node.next, newState);
          }

          return { ...newState, isComplete: true };
        }

        case 'condition': {
          const nextNodeId = evaluateCondition(node, newState.variables);
          return advance(nextNodeId, newState);
        }

        case 'delay': {
          // For now, skip delay and advance immediately
          // Typing indicator is handled separately
          return advance(node.next, newState);
        }

        case 'end':
          return { ...newState, isComplete: true };

        default:
          return newState;
      }
    },
    [],
  );

  // Auto-start on mount
  useEffect(() => {
    if (flowDef && state.currentNodeId && state.messages.length === 0) {
      setState((prev) => advance(flowDef.startNodeId, prev));
    }
  }, [flowDef]); // eslint-disable-line react-hooks/exhaustive-deps

  const pendingAdvanceRef = useRef<string | null>(null);

  const handleUserAction = useCallback(
    (action: UserAction) => {
      const parsed = parsedRef.current;
      if (!parsed || !state.isWaitingForInput) return;

      // Build the user reply
      let replyText = '';
      let variableUpdate: Record<string, string> = {};

      switch (action.type) {
        case 'button_reply':
          replyText = action.label;
          variableUpdate = { last_selection: action.buttonId };
          break;
        case 'list_select':
          replyText = action.label;
          variableUpdate = { last_selection: action.rowId };
          break;
        case 'menu_select':
          replyText = action.label;
          variableUpdate = { last_selection: action.optionId };
          break;
        case 'form_submit':
          replyText = 'Formulario enviado';
          variableUpdate = action.data;
          break;
        case 'text_input':
          replyText = action.text;
          variableUpdate = { last_input: action.text };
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

      // Find the next node ID
      const currentNode = parsed.nodeMap.get(state.currentNodeId!);
      let nextNodeId: string | undefined;
      if (currentNode?.type === 'message') {
        const msgNode = currentNode as MessageNode;
        const selectionId =
          action.type === 'button_reply' ? action.buttonId :
          action.type === 'list_select' ? action.rowId :
          action.type === 'menu_select' ? action.optionId :
          action.type === 'text_input' ? 'default' :
          'default';
        nextNodeId = msgNode.responseMap?.[selectionId] ?? msgNode.next;
      }

      // Step 1: show user message + typing indicator
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMessage],
        variables: { ...prev.variables, ...variableUpdate },
        isWaitingForInput: false,
        isTyping: !!nextNodeId,
      }));

      // Step 2: after a delay, show the bot response
      if (nextNodeId) {
        pendingAdvanceRef.current = nextNodeId;
        const delay = 600 + Math.random() * 600; // 600-1200ms
        setTimeout(() => {
          setState((prev) => {
            const result = advance(pendingAdvanceRef.current!, { ...prev, isTyping: false });
            pendingAdvanceRef.current = null;
            return result;
          });
        }, delay);
      } else {
        setState((prev) => ({ ...prev, isComplete: true }));
      }
    },
    [state.isWaitingForInput, state.currentNodeId, advance],
  );

  const reset = useCallback(() => {
    if (flowDef) {
      const initial = createInitialState(flowDef);
      setState(advance(flowDef.startNodeId, initial));
    }
  }, [flowDef, advance]);

  const stepBack = useCallback(() => {
    if (!flowDef || state.history.length <= 1) return;

    // Replay from start to history[-2]
    const targetHistory = state.history.slice(0, -1);
    let replayState = createInitialState(flowDef);

    // We re-advance to each node in history except the last
    // This is a simplified approach — just reset for now
    replayState = advance(flowDef.startNodeId, replayState);
    setState(replayState);
  }, [flowDef, state.history, advance]);

  const setControlValue = useCallback(
    (key: string, value: string | boolean) => {
      setControlState((prev) => {
        if (key === 'prizeType') return { ...prev, prizeType: value as string };
        if (key === 'photoLegibility') return { ...prev, photoLegibility: value as boolean };
        if (key === 'selectedBranch') return { ...prev, selectedBranch: value as string };
        return {
          ...prev,
          customToggles: { ...prev.customToggles, [key]: value as boolean },
        };
      });

      // Also update engine variables
      setState((prev) => ({
        ...prev,
        variables: { ...prev.variables, [key]: value },
      }));
    },
    [],
  );

  return {
    state,
    controlState,
    contactName: flowDef?.metadata.contactName ?? 'Bot',
    contactAvatar: flowDef?.metadata.contactAvatar,
    handleUserAction,
    reset,
    stepBack,
    setControlValue,
  };
}
