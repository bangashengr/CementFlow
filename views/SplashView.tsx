
import React from 'react';

interface SplashViewProps {
  onEnter: () => void;
}

const SplashView: React.FC<SplashViewProps> = ({ onEnter }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 text-white p-6">
      <div className="max-w-md w-full text-center">
        {/* Animated Logo */}
        <div className="mb-8 relative inline-block">
          <div className="w-24 h-24 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center mx-auto shadow-2xl animate-pulse">
            <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center text-4xl font-bold shadow-inner">
              C
            </div>
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-sm shadow-lg">
            ★
          </div>
        </div>

        <h1 className="text-4xl font-extrabold mb-2 tracking-tight">CementFlow <span className="text-blue-300">Pro</span></h1>
        <p className="text-blue-100/70 mb-12 font-medium">Distribution Management Suite</p>
        
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-8 mb-8 shadow-2xl">
          <div className="flex items-center gap-4 mb-8 text-left">
            <img src="https://picsum.photos/seed/fayaz/64/64" className="w-16 h-16 rounded-2xl border-2 border-white/20 shadow-lg" alt="User" />
            <div>
              <p className="text-sm text-blue-300/80 font-semibold uppercase tracking-wider">Logged in as</p>
              <p className="text-2xl font-bold">Fayaz Rehman</p>
            </div>
          </div>

          <button
            onClick={onEnter}
            className="w-full py-4 bg-white text-blue-700 font-bold text-lg rounded-2xl hover:bg-blue-50 transition-all transform active:scale-95 shadow-xl"
          >
            ENTER APP
          </button>
        </div>

        <p className="text-xs text-blue-300/50">Version 2.4.0 • Enterprise Edition</p>
      </div>
    </div>
  );
};

export default SplashView;
