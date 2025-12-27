
import { useState, useRef, useCallback, useEffect } from 'react';
// FIX: The 'LiveSession' type is not exported from the @google/genai package.
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ConnectionStatus, Transcription } from '../types';
import { createBlob, encode } from '../utils/audio';

// Ensure process.env.API_KEY is handled gracefully if not set.
const API_KEY = process.env.API_KEY;

export const useGeminiLive = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.IDLE);
  const [currentTranscription, setCurrentTranscription] = useState('');
  const [transcriptionHistory, setTranscriptionHistory] = useState<Transcription[]>([]);

  // FIX: Using 'any' because 'LiveSession' is not an exported type from the library.
  const sessionRef = useRef<any | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const transcriptionBufferRef = useRef('');

  const stopListening = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    scriptProcessorRef.current?.disconnect();
    mediaStreamSourceRef.current?.disconnect();
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(console.error);
    }
    
    if (sessionRef.current) {
        try {
            sessionRef.current.close();
        } catch (error) {
            console.error("Error closing session:", error);
        }
    }

    sessionRef.current = null;
    audioContextRef.current = null;
    scriptProcessorRef.current = null;
    mediaStreamSourceRef.current = null;
    mediaStreamRef.current = null;
    transcriptionBufferRef.current = '';
    setCurrentTranscription('');
    setStatus(ConnectionStatus.IDLE);
  }, []);

  const startListening = useCallback(async () => {
    if (!API_KEY) {
      alert("API key is not configured. Please set the API_KEY environment variable.");
      setStatus(ConnectionStatus.ERROR);
      return;
    }

    if (status !== ConnectionStatus.IDLE && status !== ConnectionStatus.ERROR) {
      return;
    }

    setStatus(ConnectionStatus.CONNECTING);
    transcriptionBufferRef.current = '';
    setCurrentTranscription('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey: API_KEY });
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus(ConnectionStatus.LISTENING);
            // FIX: Cast 'window' to 'any' to support 'webkitAudioContext' for older browsers without causing a TypeScript error.
            const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = inputAudioContext;

            const source = inputAudioContext.createMediaStreamSource(stream);
            mediaStreamSourceRef.current = source;

            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then((session) => {
                 // FIX: Removed redundant and racy 'if (sessionRef.current)' check to align with Gemini API guidelines.
                 session.sendRealtimeInput({ media: pcmBlob });
              }).catch(console.error);
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              transcriptionBufferRef.current += text;
              setCurrentTranscription(transcriptionBufferRef.current);
            }

            if (message.serverContent?.turnComplete) {
              const fullTranscription = transcriptionBufferRef.current.trim();
              if (fullTranscription) {
                setTranscriptionHistory(prev => [
                  ...prev,
                  { id: crypto.randomUUID(), text: fullTranscription },
                ]);
              }
              transcriptionBufferRef.current = '';
              setCurrentTranscription('');
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error('Gemini Live API Error:', e);
            setStatus(ConnectionStatus.ERROR);
            stopListening();
          },
          onclose: () => {
            stopListening();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO], // Required but we won't play the audio
          inputAudioTranscription: {},
          systemInstruction: 'You are a highly accurate and fast Burmese speech-to-text transcription service. Only output the transcribed text, without any additional conversational filler or commentary.',
        },
      });
      
      sessionRef.current = await sessionPromise;

    } catch (err) {
      console.error('Failed to start listening:', err);
      setStatus(ConnectionStatus.ERROR);
      stopListening();
    }
  }, [status, stopListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    status,
    startListening,
    stopListening,
    currentTranscription,
    transcriptionHistory,
  };
};
