
import React from 'react';
import { Truck } from '../types';

interface TransitMonitorViewProps {
  trucks: Truck[];
  onArrive: (truck: Truck) => void;
}

const TransitMonitorView: React.FC<TransitMonitorViewProps> = ({ trucks, onArrive }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Trucks In Transit</h1>
        <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">Primary Logistics Stream (Co → WH)</p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-950 text-white">
            <tr>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Truck No</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Brands Breakdown</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Bags</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {trucks.length > 0 ? trucks.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-8 py-6 font-black text-xl text-slate-800 uppercase tracking-tighter">{t.number}</td>
                <td className="px-8 py-6">
                  <div className="flex flex-wrap gap-2">
                    {t.brands.map((brand, bIdx) => (
                      <div key={bIdx} className="flex items-center bg-blue-50 border border-blue-100 rounded-lg px-2 py-1 gap-2">
                        <span className="font-black text-[9px] text-blue-600 uppercase tracking-widest">{brand}</span>
                        <span className="w-px h-2.5 bg-blue-200"></span>
                        <span className="font-bold text-[9px] text-blue-400">{t.bagsPerBooking[bIdx]}</span>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-8 py-6 text-center font-black text-lg text-slate-900">{t.bags}</td>
                <td className="px-8 py-6">
                  <span className="flex items-center gap-2 text-orange-600 font-black text-[10px] uppercase tracking-widest">
                    <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                    En Route
                  </span>
                </td>
                <td className="px-8 py-6 text-right">
                  <button 
                    onClick={() => onArrive(t)}
                    className="px-6 py-2.5 bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-xl hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-blue-500/10"
                  >
                    Mark Arrived
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="px-8 py-32 text-center text-slate-300 font-black uppercase tracking-[0.4em] italic">No active factory lift fleet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransitMonitorView;
