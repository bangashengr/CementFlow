
import React from 'react';
import { Truck } from '../types';

interface DeliveryMonitorViewProps {
  trucks: Truck[];
  onConfirm: (truck: Truck) => void;
}

const DeliveryMonitorView: React.FC<DeliveryMonitorViewProps> = ({ trucks, onConfirm }) => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Live Delivery Stream</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Real-time Last-Mile Fulfillment Monitor</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-4">
           <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{trucks.length} Trucks Active</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {trucks.length > 0 ? trucks.map((t) => (
          <div key={t.id} className="bg-white rounded-[3rem] border border-slate-200 shadow-xl overflow-hidden flex flex-col group hover:shadow-2xl transition-all">
             <div className="p-8 space-y-6 flex-1">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-3xl text-white shadow-xl group-hover:scale-110 transition-transform">🚛</div>
                      <div>
                         <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t.number}</h3>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Driver: {t.driverName || 'N/A'}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full font-black text-[9px] uppercase tracking-[0.2em] border border-blue-100 animate-pulse">En Route</span>
                      <p className="text-2xl font-black text-slate-900 mt-2">{t.bags} <span className="text-xs text-slate-400 font-bold">Bags Total</span></p>
                   </div>
                </div>

                <div className="space-y-4">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3">
                      <span className="w-8 h-px bg-slate-200"></span>
                      Active Payload Manifest
                   </h4>
                   <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                      {t.customerNames.map((name, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white transition-all">
                           <div className="flex items-center gap-3">
                              <span className="text-lg opacity-40">📍</span>
                              <div>
                                 <p className="font-black text-slate-800 uppercase text-xs tracking-tight">{name}</p>
                                 <p className="text-[9px] font-medium text-slate-400 truncate max-w-[150px]">{t.destinations[idx]}</p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="font-black text-blue-600 text-sm">{t.bagsPerBooking?.[idx] || '—'}</p>
                              <p className="text-[8px] font-black text-slate-400 uppercase">Ordered Bags</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => onConfirm(t)}
                  className="flex-1 py-4 bg-slate-950 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-blue-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
                >
                  Report Drop-off / Delivery
                </button>
             </div>
          </div>
        )) : (
          <div className="col-span-full py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
             <div className="text-7xl mb-6">🛰️</div>
             <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest">No Active Last-Mile Units</h2>
             <p className="text-slate-400 font-medium max-w-sm mt-2">All dispatched trucks have returned or haven't left the warehouse bay yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryMonitorView;
