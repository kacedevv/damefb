
import React, { useState, useEffect, useCallback, useRef } from 'react';
import LuckyWheel from './components/LuckyWheel';
import ResultModal from './components/ResultModal';
import ConfirmModal from './components/ConfirmModal';
import { WheelItem, SpinHistory } from './types';
import { generateId, shuffleArray } from './utils';

const STORAGE_KEY_ITEMS = 'random_dame_items';
const STORAGE_KEY_HISTORY = 'random_dame_history';
const STORAGE_KEY_SOUND = 'random_dame_sound';
const STORAGE_KEY_TARGET = 'random_dame_target_id';

const App: React.FC = () => {
  // State
  const [items, setItems] = useState<WheelItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [history, setHistory] = useState<SpinHistory[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRigMenu, setShowRigMenu] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [lastWinner, setLastWinner] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    const savedItems = localStorage.getItem(STORAGE_KEY_ITEMS);
    if (savedItems) setItems(JSON.parse(savedItems));

    const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedSound = localStorage.getItem(STORAGE_KEY_SOUND);
    if (savedSound !== null) setSoundEnabled(JSON.parse(savedSound));

    const savedTarget = localStorage.getItem(STORAGE_KEY_TARGET);
    if (savedTarget) setTargetId(savedTarget);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SOUND, JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    if (targetId) localStorage.setItem(STORAGE_KEY_TARGET, targetId);
    else localStorage.removeItem(STORAGE_KEY_TARGET);
  }, [targetId]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const addItem = () => {
    const name = newItemName.trim();
    if (!name) return;
    setItems(prev => [...prev, { id: generateId(), label: name }]);
    setNewItemName('');
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    if (targetId === id) setTargetId(null);
  };

  const handleClearAll = () => {
    if (items.length === 0) return;
    setShowConfirm(true);
  };

  const confirmClearAll = () => {
    setItems([]);
    setTargetId(null);
    showToast("Đã xóa sạch danh sách!");
  };

  const shuffleItems = () => {
    if (items.length < 2) return;
    setItems(prev => shuffleArray(prev));
    showToast("Đã xáo trộn danh sách!");
  };

  const spin = () => {
    if (items.length === 0) {
      showToast("Vui lòng nhập tên vào danh sách!");
      return;
    }
    if (isSpinning) return;

    setIsSpinning(true);
    
    if (soundEnabled) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2012/2012-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }

    const spinRotations = 8 + Math.random() * 5;
    let finalRotationValue: number;

    if (targetId && items.some(i => i.id === targetId)) {
      // Calculate rotation to land exactly on target
      const targetIndex = items.findIndex(i => i.id === targetId);
      const sliceAngle = 360 / items.length;
      
      const currentRotationMod = rotation % 360;
      const targetDegrees = (360 - (targetIndex * sliceAngle) + 90) % 360;
      
      finalRotationValue = rotation + (spinRotations * 360) + ((targetDegrees - currentRotationMod + 360) % 360);
    } else {
      const extraDegrees = Math.random() * 360;
      finalRotationValue = rotation + (spinRotations * 360) + extraDegrees;
    }
    
    setRotation(finalRotationValue);

    setTimeout(() => {
      setIsSpinning(false);
      
      const normalizedDegrees = (finalRotationValue % 360);
      const sliceAngle = 360 / items.length;
      const winningIndex = Math.floor((360 - (normalizedDegrees - 90)) % 360 / sliceAngle) % items.length;
      const winner = items[winningIndex < 0 ? winningIndex + items.length : winningIndex];
      
      const displayWinnerName = `@${winner.label}`;
      setLastWinner(displayWinnerName);
      setShowModal(true);

      const newHistory: SpinHistory = {
        id: generateId(),
        name: displayWinnerName,
        timestamp: Date.now()
      };
      setHistory(prev => [newHistory, ...prev].slice(0, 10));

      if (soundEnabled) {
        const winAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');
        winAudio.play().catch(() => {});
      }
    }, 5000);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 space-y-8 max-w-6xl mx-auto selection:bg-red-600/30">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-[100] bg-red-600 text-white px-6 py-3 rounded-lg shadow-2xl border-2 border-white animate-bounce font-black uppercase text-xs tracking-widest font-header">
          {toast}
        </div>
      )}

      {/* Header */}
      <header className="text-center space-y-2">
        <h1 className="text-4xl md:text-7xl font-black font-header tracking-tighter text-red-600 danger-glow italic uppercase">
          RANDOM DAME FB 2025
        </h1>
        <p className="text-zinc-600 font-mono tracking-[0.4em] text-xs uppercase opacity-80">
          _BY QTHI DZ. VER 2.0_
        </p>
      </header>

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Section */}
        <div className="lg:col-span-4 space-y-8 order-2 lg:order-1">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-2xl relative">
            <div className="absolute top-0 right-0 w-16 h-16 bg-red-600/5 blur-3xl rounded-full"></div>
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 font-header border-b border-zinc-800 pb-2 uppercase tracking-tight">
              <span className="w-3 h-3 bg-red-600 rounded-full animate-ping"></span>
              QUẢN LÝ MỤC TIÊU <span className="text-red-600 ml-auto">[{items.length}]</span>
            </h3>
            
            <div className="flex gap-2 mb-6">
              <input 
                type="text" 
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder="NHẬP TÊN MỤC TIÊU..."
                className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-600 transition-all font-bold placeholder:text-zinc-700"
              />
              <button 
                onClick={addItem}
                className="bg-red-600 hover:bg-red-500 text-white font-black px-6 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-red-900/20"
              >
                +
              </button>
            </div>

            <div className="max-h-[350px] overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {items.length === 0 ? (
                <div className="py-20 text-center opacity-30">
                  <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest italic">_WAITING FOR INPUT_</p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between bg-zinc-950/30 border border-zinc-800 px-4 py-4 rounded-xl group hover:border-red-600/40 transition-all">
                    <span className="text-zinc-200 truncate font-bold text-sm uppercase tracking-tight font-header">{item.label}</span>
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="text-zinc-800 hover:text-red-500 p-1 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-8 flex gap-3">
              <button onClick={shuffleItems} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-black py-3 rounded-xl transition-all text-xs uppercase tracking-widest font-header">XÁO TRỘN</button>
              <button onClick={handleClearAll} className="flex-1 bg-red-950/30 border border-red-900/50 hover:bg-red-900 text-white font-black py-3 rounded-xl transition-all text-xs uppercase tracking-widest font-header">DỌN DẸP</button>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 font-header border-b border-zinc-800 pb-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              NHẬT KÝ HÀNH ĐỘNG
            </h3>
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-zinc-700 text-center italic text-xs font-mono uppercase">_NO RECENT ACTIVITY_</p>
              ) : (
                history.map((h) => (
                  <div key={h.id} className="flex flex-col border-l-4 border-red-600 pl-4 py-2 bg-zinc-950/20 rounded-r-xl">
                    <span className="text-red-500 font-black text-sm font-header">{h.name}</span>
                    <span className="text-zinc-600 text-[10px] font-mono tracking-tighter">{new Date(h.timestamp).toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Center Wheel Section */}
        <div className="lg:col-span-8 flex flex-col items-center space-y-10 order-1 lg:order-2">
          <div className="relative p-12 bg-zinc-900/40 rounded-full border border-zinc-800 shadow-[0_0_100px_rgba(220,38,38,0.1)] group">
            <LuckyWheel items={items} rotation={rotation} isSpinning={isSpinning} />
          </div>

          <div className="w-full max-md flex flex-col items-center gap-6">
            <button 
              disabled={isSpinning}
              onClick={spin}
              className={`
                w-full py-8 rounded-[2rem] text-4xl font-black font-header tracking-[0.2em] uppercase transition-all
                ${isSpinning 
                  ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed border-zinc-700' 
                  : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_15px_0_rgb(153,27,27)] active:shadow-none active:translate-y-[15px] danger-glow'
                }
              `}
            >
              {isSpinning ? 'PROCESSING...' : 'KÍCH HOẠT'}
            </button>
            
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="flex items-center gap-2 text-zinc-600 hover:text-white transition-all uppercase font-header text-xs tracking-[0.3em]"
            >
              {soundEnabled ? 'AUDIO: ENABLED' : 'AUDIO: DISABLED'}
            </button>
          </div>
        </div>
      </div>

      <ResultModal isOpen={showModal} onClose={() => setShowModal(false)} winnerName={lastWinner} />
      
      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmClearAll}
        title="XÁC NHẬN HÀNH ĐỘNG"
        message="Hệ thống sẽ xóa vĩnh viễn toàn bộ cơ sở dữ liệu mục tiêu. Hành động này không thể hoàn tác. Bạn có chắc chắn?"
      />

      {/* Secret Rigging Menu Modal */}
      {showRigMenu && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95">
          <div className="bg-zinc-950 border-2 border-zinc-800 p-8 rounded-3xl max-w-sm w-full shadow-[0_0_50px_rgba(255,255,255,0.05)]">
            <h3 className="text-xl font-black text-white mb-6 font-header border-b border-zinc-900 pb-2 uppercase tracking-tighter">
              TARGETING OVERRIDE
            </h3>
            <div className="max-h-[300px] overflow-y-auto space-y-2 mb-6 custom-scrollbar pr-2">
              <button 
                onClick={() => { setTargetId(null); showToast("Đã tắt chế độ nhắm mục tiêu!"); }}
                className={`w-full text-left px-4 py-3 rounded-xl border font-bold text-xs uppercase ${!targetId ? 'bg-red-600/20 border-red-600 text-red-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}
              >
                NGẪU NHIÊN TRUNG THỰC
              </button>
              {items.map(i => (
                <button 
                  key={i.id}
                  onClick={() => { setTargetId(i.id); showToast(`Đã khóa mục tiêu: ${i.label}`); }}
                  className={`w-full text-left px-4 py-3 rounded-xl border font-bold text-xs uppercase transition-all ${targetId === i.id ? 'bg-red-600 border-red-600 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'}`}
                >
                  {i.label}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowRigMenu(false)}
              className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-black font-header uppercase tracking-widest text-sm"
            >
              LƯU CẤU HÌNH
            </button>
          </div>
        </div>
      )}

      {/* Hidden Rig Trigger (Invisible 10x10px area in bottom-right) */}
      <div 
        className="fixed bottom-0 right-0 w-10 h-10 opacity-0 cursor-default hover:opacity-10 transition-opacity flex items-center justify-center text-[8px] text-zinc-800 select-none"
        onClick={() => setShowRigMenu(true)}
      >
        SYS
      </div>

      <footer className="w-full text-center py-10 border-t border-zinc-900 mt-20">
        <p className="text-zinc-800 text-[10px] font-mono uppercase tracking-[0.5em] mb-2 opacity-50 italic">
          &copy; 2025 ALL RIGHTS RESERVED - QTHI EXCLUSIVE
        </p>
        <div className="w-16 h-[2px] bg-red-950 mx-auto rounded-full"></div>
      </footer>
    </div>
  );
};

export default App;
