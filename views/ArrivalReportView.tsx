
import React, { useState } from 'react';
import { Truck } from '../types';

interface ArrivalReportViewProps {
  truck: Truck | null;
  onConfirm: (id: string, qty: number) => void;
}

const ArrivalReportView: React.FC<ArrivalReportViewProps> = ({ truck, onConfirm }) => {
  const [actual, setActual] = useState(truck?.bags || 0);

  if (!truck) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-6">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Warehouse Arrival Report</h1>
        <p className="text-slate-500 font-medium tracking-wide">Registering incoming shipment at Qutbal Warehouse</p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="h-2 bg-blue-600"></div>
        <div className="p-10 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Truck Number</p>
              <p className="text-2xl font-black text-slate-900 tracking-tight">{truck.number}</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Booking Ref</p>
              {/* Fixed: Use bookingIds array instead of non-existent bookingId property */}
              <p className="text-2xl font-black text-slate-900 tracking-tight">{truck.bookingIds.join(', ')}</p>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl text-white flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Bags on Manifest</p>
              <p className="text-4xl font-black">{truck.bags} <span className="text-lg font-medium text-slate-500">Bags</span></p>
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-4xl shadow-inner">🚛</div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Actual Bags Received</label>
            <div className="relative">
              <input 
                type="number" 
                value={actual || ''}
                onChange={e => setActual(Number(e.target.value))}
                className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl text-6xl font-black text-blue-600 focus:border-blue-500 outline-none transition-all text-center" 
                placeholder="0"
              />
              <span className="absolute right-10 top-1/2 -translate-y-1/2 font-black text-slate-200 uppercase tracking-widest pointer-events-none">Bags</span>
            </div>
          </div>

          <button 
            onClick={() => onConfirm(truck.id, actual)}
            className="w-full py-6 bg-blue-600 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-700 transition-all active:scale-95"
          >
            CONFIRM ARRIVAL
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArrivalReportView;
