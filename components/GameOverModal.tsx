
import React from 'react';

interface GameOverModalProps {
  score: number;
  onRestart: () => void;
  onRevive: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ score, onRestart, onRevive }) => {
  const handleShare = () => {
    // In a real app, this would use the Web Share API
    alert("Share link copied! Game will now revive.");
    onRevive();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm mx-4 transform animate-in zoom-in-95 duration-300">
        <h2 className="text-4xl font-extrabold text-orange-600 mb-2">Game Over!</h2>
        <div className="text-6xl mb-4">😵</div>
        
        <p className="text-gray-500 font-medium mb-1 uppercase tracking-wider text-sm">Your Final Score</p>
        <p className="text-5xl font-black text-orange-500 mb-8">{score}</p>

        <div className="space-y-4">
          <button 
            onClick={handleShare}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span className="text-xl">📢</span> Share to Revive
          </button>
          
          <button 
            onClick={onRestart}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-2xl transition-all active:scale-95"
          >
            Try Again
          </button>
        </div>
        
        <p className="mt-6 text-xs text-gray-400">
          Reviving clears the top portion of the container.
        </p>
      </div>
    </div>
  );
};

export default GameOverModal;
