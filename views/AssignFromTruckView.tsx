
import React, { useState } from 'react';
import { CustomerBooking, Truck } from '../types';

interface AssignFromTruckViewProps {
  booking: CustomerBooking | null;
  trucksAtWH: Truck[];
  onConfirm: (truck: Truck, bags: number) => void;
}

const AssignFromTruckView: React.FC<AssignFromTruckViewProps> = ({ booking, trucksAtWH, onConfirm }) => {
  const [selectedTruckId, setSelectedTruckId] = useState(trucksAtWH[0]?.id || '');
  const [bags, setBags] = useState(0);

  const selectedTruck = trucksAtWH.find(t => t.id === selectedTruckId);

  if (!booking) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in zoom-in-95 duration-300">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Assign from Loaded Truck</h1>
        <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">Load Splitting Fulfillment</p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-indigo-700 p-8 text-white flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Select Active Vehicle</p>
            <select 
              value={selectedTruckId}
              onChange={e => setSelectedTruckId(e.target.value)}
              className="bg-transparent text-2xl font-black outline-none border-b-2 border-indigo-400"
            >
              {trucksAtWH.map(t => <option key={t.id} value={t.id} className="text-slate-900">{t.number}</option>)}
            </select>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Truck Capacity</p>
             <p className="text-3xl font-black">{selectedTruck?.bags || 0} <span className="text-xs">Bags</span></p>
          </div>
        </div>

        <div className="p-10 space-y-10">
          <div className="space-y-4">
            <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Bags for Booking #{booking.id}</label>
            <div className="relative">
              <input 
                type="number" 
                value={bags || ''} 
                onChange={e => setBags(Math.min(selectedTruck?.bags || 0, Number(e.target.value)))}
                className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl text-6xl font-black text-indigo-700 focus:border-indigo-500 transition-all outline-none text-center" 
                placeholder="0"
              />
              <div className="absolute right-10 top-1/2 -translate-y-1/2 text-slate-300 font-black uppercase tracking-widest pointer-events-none">Bags</div>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center justify-between">
             <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Remaining on Truck</p>
               <p className="text-2xl font-black text-slate-900">{(selectedTruck?.bags || 0) - bags}</p>
             </div>
             <div className="text-right">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Destination</p>
               {/* Fix: Changed location to address */}
               <p className="font-bold text-slate-700">{booking.address}</p>
             </div>
          </div>

          <button 
            onClick={() => selectedTruck && onConfirm(selectedTruck, bags)}
            className="w-full py-6 bg-indigo-700 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-indigo-800 transition-all active:scale-95"
          >
            Confirm Splitting
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignFromTruckView;
