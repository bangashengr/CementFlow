
import React, { useState } from 'react';
import { Truck } from '../types';

interface CrossDockingViewProps {
  fromTruck: Truck | null;
  toTrucks: Truck[];
  onConfirm: (qty: number) => void;
}

const CrossDockingView: React.FC<CrossDockingViewProps> = ({ fromTruck, toTrucks, onConfirm }) => {
  const [selectedTarget, setSelectedTarget] = useState(toTrucks[0]?.id || '');
  const [transferQty, setTransferQty] = useState(0);

  if (!fromTruck) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in zoom-in duration-300">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Cross Docking</h1>
        <p className="text-slate-500 font-medium">Inter-truck inventory transfer</p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-10">
        <div className="flex items-center gap-6">
          <div className="flex-1 p-6 bg-slate-950 rounded-3xl text-white">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">From Truck</p>
            <p className="text-2xl font-black">{fromTruck.number}</p>
            <p className="text-sm font-bold text-blue-400 mt-2">{fromTruck.bags} Bags Available</p>
          </div>
          <div className="text-4xl">➡️</div>
          <div className="flex-1 p-6 bg-slate-50 rounded-3xl border-2 border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Truck</p>
            <select 
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full bg-transparent text-2xl font-black text-slate-900 outline-none"
            >
              {toTrucks.map(t => <option key={t.id} value={t.id}>{t.number}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-sm font-black text-slate-700 uppercase tracking-widest block">Number of Bags to Transfer</label>
          <div className="relative">
            <input 
              type="number" 
              value={transferQty || ''}
              onChange={(e) => setTransferQty(Math.min(fromTruck.bags, Number(e.target.value)))}
              className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl text-5xl font-black text-blue-700 focus:border-blue-500 outline-none"
            />
            <span className="absolute right-10 top-1/2 -translate-y-1/2 text-slate-400 font-black uppercase tracking-widest">Bags</span>
          </div>
        </div>

        <button 
          onClick={() => onConfirm(transferQty)}
          className="w-full py-6 bg-slate-900 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-95"
        >
          Confirm Transfer
        </button>
      </div>
    </div>
  );
};

export default CrossDockingView;
