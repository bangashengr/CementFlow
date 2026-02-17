
import React, { useState } from 'react';
import { CustomerBooking } from '../types';

interface AssignFromStockViewProps {
  booking: CustomerBooking | null;
  availableStock: number;
  onConfirm: (bags: number) => void;
}

const AssignFromStockView: React.FC<AssignFromStockViewProps> = ({ booking, availableStock, onConfirm }) => {
  const [bags, setBags] = useState(0);

  if (!booking) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Assign from Stock</h1>
        <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">Warehouse Inventory Fulfillment</p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-10">
        <div className="flex gap-4">
          <div className="flex-1 bg-slate-900 p-6 rounded-3xl text-white">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Booking Balance</p>
            {/* Fix: Changed totalBags to bagsRequired */}
            <p className="text-3xl font-black">{booking.bagsRequired - booking.deliveredBags} <span className="text-xs">Bags</span></p>
          </div>
          <div className="flex-1 bg-blue-600 p-6 rounded-3xl text-white shadow-xl shadow-blue-500/20">
            <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest mb-1">WH Floor Stock</p>
            <p className="text-3xl font-black">{availableStock.toLocaleString()} <span className="text-xs">Bags</span></p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Bags to Deliver Now</label>
          <div className="relative">
            <input 
              type="number" 
              value={bags || ''} 
              onChange={e => setBags(Math.min(availableStock, Number(e.target.value)))}
              className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl text-6xl font-black text-blue-600 focus:border-blue-500 transition-all outline-none text-center" 
              placeholder="0"
            />
            <div className="absolute right-10 top-1/2 -translate-y-1/2 text-slate-300 font-black uppercase tracking-widest pointer-events-none">Bags</div>
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Destination / Address</p>
           {/* Fix: Changed location to address */}
           <p className="font-bold text-slate-700">{booking.address}</p>
        </div>

        <button 
          onClick={() => onConfirm(bags)}
          className="w-full py-6 bg-slate-950 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-95"
        >
          Confirm Assignment
        </button>
      </div>
    </div>
  );
};

export default AssignFromStockView;
