
import React from 'react';
import { getWinnerMessage } from '../utils';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  winnerName: string | null;
}

const ResultModal: React.FC<ResultModalProps> = ({ isOpen, onClose, winnerName }) => {
  if (!isOpen || !winnerName) return null;

  // Ensure @ is prefixed to the winner name
  const formattedName = winnerName.startsWith('@') ? winnerName : `@${winnerName}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md" onClick={onClose}>
      <div 
        className="bg-zinc-950 border-4 border-red-600 rounded-2xl p-8 max-w-md w-full text-center danger-border-glow shadow-[0_0_100px_rgba(220,38,38,0.3)]"
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-6">
          <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6 danger-border-glow shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black font-header text-red-600 uppercase mb-2 danger-glow tracking-tighter">
            CẢNH BÁO NGUY HIỂM
          </h2>
        </div>
        
        <p className="text-2xl font-black text-white mb-10 tracking-wide uppercase leading-tight font-header">
          {getWinnerMessage(formattedName)}
        </p>

        <button
          onClick={onClose}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-xl transition-all uppercase tracking-[0.2em] border-b-4 border-red-900 active:border-b-0 active:translate-y-1 font-header text-lg"
        >
          THOÁT HỆ THỐNG
        </button>
      </div>
    </div>
  );
};

export default ResultModal;
