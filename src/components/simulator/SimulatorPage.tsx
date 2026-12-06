import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import PhoneCasing from './phone/PhoneCasing';
import WhatsAppChat from './phone/WhatsAppChat';
import ControlPanel from './controls/ControlPanel';
import { useSimulatorEngine } from './engine/useSimulatorEngine';

export default function SimulatorPage() {
  const { flowName } = useParams<{ flowName: string }>();
  const engine = useSimulatorEngine(flowName ?? '');

  const handleSendText = useCallback(
    (text: string) => {
      engine.handleUserAction({ type: 'text_input', text });
    },
    [engine.handleUserAction],
  );

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center gap-8 p-8">
      <PhoneCasing>
        <WhatsAppChat
          messages={engine.state.messages}
          contactName={engine.contactName}
          isTyping={engine.state.isTyping}
          onUserAction={engine.handleUserAction}
          onSendText={handleSendText}
        />
      </PhoneCasing>

      <ControlPanel
        flowName={flowName ?? ''}
        state={engine.state}
        onReset={engine.reset}
      />
    </div>
  );
}

// For lazy loading via React Router
export const Component = SimulatorPage;
