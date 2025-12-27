
import React, { useState } from 'react';
import { Transcription } from '../types';
import { Icon } from './Icon';

interface TranscriptionCardProps {
  transcription: Transcription;
}

export const TranscriptionCard: React.FC<TranscriptionCardProps> = ({ transcription }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(transcription.text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-slate-800 p-4 rounded-lg shadow-md flex items-start space-x-4 transition-colors duration-300">
      <div className="flex-grow">
        <p className="text-slate-100 whitespace-pre-wrap">{transcription.text}</p>
      </div>
      <button
        onClick={handleCopy}
        className="flex-shrink-0 p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-800"
        aria-label="Copy text"
        style={{ backgroundColor: copied ? 'rgb(34 197 94)' : 'rgb(71 85 105)' }} /* bg-green-500 or bg-slate-600 */
      >
        {copied ? (
          <Icon name="check" className="w-5 h-5 text-white" />
        ) : (
          <Icon name="copy" className="w-5 h-5 text-slate-200" />
        )}
      </button>
    </div>
  );
};
