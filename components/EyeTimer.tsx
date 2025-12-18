
import React, { useState, useEffect } from 'react';

interface EyeTimerProps {
  onRest: () => void;
}

const EyeTimer: React.FC<EyeTimerProps> = ({ onRest }) => {
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setShowModal(true);
          return 15 * 60; // Reset
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    setShowModal(false);
    onRest();
  };

  return (
    <>
      <div className="fixed bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg border-2 border-green-400 flex items-center space-x-2 z-40 transition-all hover:scale-105">
        <span className="text-xl">👀</span>
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 font-bold">距離休息還有</span>
          <span className="text-sm font-bold text-green-600 font-mono">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border-4 border-yellow-400 animate-bounce-short">
            <div className="text-6xl mb-4">🌳</div>
            <h2 className="text-2xl font-bold text-green-700 mb-4 font-kids">眼睛休息時間到囉！</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              小朋友，你已經看了 15 分鐘的螢幕了。請站起來動一動，看看遠方的綠色植物，讓眼睛放鬆一下吧！
            </p>
            <button
              onClick={handleClose}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all active:scale-95"
            >
              我看好遠方了！
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default EyeTimer;
