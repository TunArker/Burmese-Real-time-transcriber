
import React from 'react';
import { useGeminiLive } from './hooks/useGeminiLive';
import { ConnectionStatus } from './types';
import { TranscriptionCard } from './components/TranscriptionCard';
import { Icon } from './components/Icon';

const App: React.FC = () => {
  const {
    status,
    startListening,
    stopListening,
    currentTranscription,
    transcriptionHistory,
  } = useGeminiLive();

  const isListening = status === ConnectionStatus.LISTENING;
  const isConnecting = status === ConnectionStatus.CONNECTING;

  const getStatusIndicator = () => {
    switch (status) {
      case ConnectionStatus.CONNECTING:
        return (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
            <span className="text-yellow-400">Connecting...</span>
          </div>
        );
      case ConnectionStatus.LISTENING:
        return (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse-fast"></div>
            <span className="text-green-400">Listening...</span>
          </div>
        );
      case ConnectionStatus.ERROR:
        return (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-red-500">Error. Please try again.</span>
          </div>
        );
      case ConnectionStatus.IDLE:
      default:
        return (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
            <span className="text-gray-400">Press the mic to start</span>
          </div>
        );
    }
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col font-sans">
      <header className="p-4 text-center border-b border-slate-700 shadow-md">
        <h1 className="text-2xl font-bold text-cyan-400">Burmese Real-time Transcriber</h1>
        <p className="text-sm text-slate-400 mt-1">မြန်မာလိုပြောပြီး စာသားအဖြစ်ရယူပါ</p>
      </header>

      <main className="flex-grow p-4 md:p-6 flex flex-col overflow-y-auto">
        <div className="flex-grow space-y-4 mb-4">
          {transcriptionHistory.length === 0 && !currentTranscription && (
             <div className="h-full flex flex-col justify-center items-center text-center text-slate-500">
                <Icon name="microphone" className="w-16 h-16 mb-4" />
                <p className="text-lg">Your transcribed text will appear here.</p>
                <p>စတင်ရန် မိုက်ခလုတ်ကို နှိပ်ပါ။</p>
             </div>
          )}
          {transcriptionHistory.slice().reverse().map((item) => (
            <TranscriptionCard key={item.id} transcription={item} />
          ))}
          {currentTranscription && (
            <div className="bg-slate-800/50 p-4 rounded-lg shadow-inner">
              <p className="text-slate-300 min-h-[1em] blinking-cursor">{currentTranscription}</p>
            </div>
          )}
        </div>
      </main>

      <footer className="sticky bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-sm p-4 border-t border-slate-700 flex flex-col items-center space-y-3">
        {getStatusIndicator()}
        <button
          onClick={isListening || isConnecting ? stopListening : startListening}
          disabled={isConnecting}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-slate-900
            ${isConnecting ? 'bg-yellow-600 cursor-not-allowed' : ''}
            ${isListening ? 'bg-red-600 hover:bg-red-700 focus:ring-red-400' : ''}
            ${!isListening && !isConnecting ? 'bg-cyan-600 hover:bg-cyan-700 focus:ring-cyan-400' : ''}
            shadow-lg transform hover:scale-105 active:scale-95`}
        >
          {isListening ? (
             <Icon name="stop" className="w-8 h-8 text-white"/>
          ) : (
             <Icon name="microphone" className="w-8 h-8 text-white"/>
          )}
        </button>
      </footer>
    </div>
  );
};

export default App;
