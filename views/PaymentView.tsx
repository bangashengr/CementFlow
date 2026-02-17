
import React, { useState } from 'react';

interface PaymentViewProps {
  onSave: () => void;
}

const PaymentView: React.FC<PaymentViewProps> = ({ onSave }) => {
  const [mode, setMode] = useState('Online');

  return (
    <div className="max-w-2xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="text-center">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Payment Processing</h1>
        <p className="text-slate-500 font-medium tracking-[0.1em] uppercase text-xs">Closing order financial lifecycle</p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl pointer-events-none">💳</div>
        
        <div className="text-center pb-8 border-b border-slate-50">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Order Collectible</p>
           <p className="text-7xl font-black text-slate-900 tracking-tighter">2,450,000 <span className="text-xl uppercase font-bold text-slate-300">PKR</span></p>
        </div>

        <div className="space-y-6">
          <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Final Settlement Mode</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['Cash', 'Online', 'Credit'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`
                  p-6 rounded-3xl border-2 font-black transition-all uppercase tracking-widest text-xs
                  ${mode === m ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-xl' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'}
                `}
              >
                {m} Settlement
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={onSave}
          className="w-full py-6 bg-slate-950 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-95"
        >
          SAVE PAYMENT & ARCHIVE
        </button>
      </div>
    </div>
  );
};

export default PaymentView;
