
import React, { useState, useMemo } from 'react';
import { Truck, CementBrand } from '../types';

interface CrossDockViewProps {
  fromTruck: Truck | null;
  atWarehouse: Truck[];
  onConfirm: (sourceId: string, targetId: string, brand: CementBrand, qty: number) => void;
}

const CrossDockView: React.FC<CrossDockViewProps> = ({ fromTruck, atWarehouse, onConfirm }) => {
  const [selectedBrand, setSelectedBrand] = useState<CementBrand | null>(null);
  const [targetId, setTargetId] = useState(atWarehouse[0]?.id || '');
  const [qty, setQty] = useState(0);

  if (!fromTruck) return null;

  const targetTruck = atWarehouse.find(t => t.id === targetId);
  const remainingCapacity = targetTruck ? Math.max(0, targetTruck.capacity - targetTruck.bags) : 0;
  
  const truckSegments = useMemo(() => {
    return fromTruck.brands.map((brand, idx) => ({
      brand,
      bags: fromTruck.bagsPerBooking[idx] || 0
    }));
  }, [fromTruck]);

  const activeSegment = truckSegments.find(s => s.brand === selectedBrand);
  const isOverCapacity = qty > remainingCapacity;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95 duration-300">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Cross Dock Authority</h1>
        <p className="text-slate-500 font-medium italic">Strategic inter-vehicle load reallocation</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-8">
          <div className="space-y-4">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Select Payload to Transfer</label>
             <div className="grid grid-cols-1 gap-3">
                {truckSegments.map(s => (
                  <button
                    key={s.brand}
                    onClick={() => { setSelectedBrand(s.brand); setQty(s.bags); }}
                    className={`p-6 rounded-2xl border-2 transition-all flex justify-between items-center ${selectedBrand === s.brand ? 'border-blue-600 bg-blue-50' : 'border-slate-50 bg-slate-50 opacity-70'}`}
                  >
                    <div>
                       <p className={`font-black text-lg ${selectedBrand === s.brand ? 'text-blue-700' : 'text-slate-800'} uppercase`}>{s.brand}</p>
                       <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Source: {fromTruck.number}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-2xl font-black text-slate-900">{s.bags}</p>
                    </div>
                  </button>
                ))}
             </div>
          </div>

          {selectedBrand && (
            <div className="space-y-4 animate-in slide-in-from-top-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">2. Bags to Move</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={qty || ''}
                  onChange={e => setQty(Math.min(activeSegment?.bags || 0, Number(e.target.value)))}
                  className={`w-full bg-slate-50 border-2 p-8 rounded-3xl text-6xl font-black outline-none transition-all text-center ${isOverCapacity ? 'border-red-500 text-red-600' : 'border-slate-100 text-blue-600 focus:border-blue-500'}`} 
                  placeholder="0"
                />
                <p className="text-center text-[10px] font-bold text-slate-400 uppercase mt-3 italic">Max available: {activeSegment?.bags} Bags</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-950 rounded-[2.5rem] p-10 text-white shadow-2xl flex flex-col justify-between">
          <div className="space-y-8">
             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">3. Target Destination Unit</label>
                <select 
                  value={targetId}
                  onChange={e => { setTargetId(e.target.value); }}
                  className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-xl font-black outline-none focus:border-blue-500"
                >
                  {atWarehouse.map(t => <option key={t.id} value={t.id} className="text-slate-900">{t.number} (Load: {t.bags})</option>)}
                </select>
                {targetTruck && (
                  <div className="p-5 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center">
                     <div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Platform Limit</p>
                        <p className="text-xl font-black tracking-tighter">{targetTruck.capacity} Bags</p>
                     </div>
                     <div className="text-right">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Free Space</p>
                        <p className={`text-xl font-black tracking-tighter ${isOverCapacity ? 'text-red-500' : 'text-green-400'}`}>{remainingCapacity} Bags</p>
                     </div>
                  </div>
                )}
             </div>

             {isOverCapacity && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                   <span className="text-2xl">⚠️</span>
                   <p className="text-[10px] font-black text-red-400 uppercase leading-relaxed">
                     Critical: Total target load ({targetTruck!.bags + qty}) exceeds vehicle safety capacity by {targetTruck!.bags + qty - targetTruck!.capacity} bags.
                   </p>
                </div>
             )}
          </div>

          <div className="pt-10">
            <button 
              onClick={() => selectedBrand && onConfirm(fromTruck.id, targetId, selectedBrand, qty)}
              disabled={qty <= 0 || isOverCapacity || !selectedBrand}
              className={`w-full py-7 text-white font-black text-xl uppercase tracking-[0.2em] rounded-[2rem] shadow-2xl transition-all active:scale-95 ${qty <= 0 || isOverCapacity || !selectedBrand ? 'bg-slate-900 text-slate-700 cursor-not-allowed border border-white/5' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/40'}`}
            >
              AUTHORIZE TRANSFER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrossDockView;
