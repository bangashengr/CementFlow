
import React, { useState } from 'react';

interface SaleEntryViewProps {
  onSave: () => void;
}

const SaleEntryView: React.FC<SaleEntryViewProps> = ({ onSave }) => {
  const [qty, setQty] = useState(0);
  const [rate, setRate] = useState(1350);
  const total = qty * rate;

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Delivery & Sale Entry</h1>
        <p className="text-slate-500">Record final sale data and generate customer invoice.</p>
      </header>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-3">
        {/* Left Side: Details */}
        <div className="md:col-span-2 p-8 space-y-8 border-r border-slate-100">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Delivery Date</label>
              <input type="date" className="w-full border border-slate-200 p-4 rounded-2xl font-bold outline-none" defaultValue="2026-01-22" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Location</label>
              <select className="w-full border border-slate-200 p-4 rounded-2xl font-bold outline-none bg-slate-50">
                <option>Qutbal Hub</option>
                <option>Islamabad Site</option>
                <option>Rawalpindi Bypass</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Customer Name</label>
            <input type="text" className="w-full border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="Type customer name or select..." />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Delivered Qty (Tons)</label>
              <input 
                type="number" 
                value={qty || ''}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full border border-slate-200 p-4 rounded-2xl font-bold text-2xl focus:border-blue-500 outline-none" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Sale Rate (per Ton)</label>
              <input 
                type="number" 
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full border border-slate-200 p-4 rounded-2xl font-bold text-2xl focus:border-blue-500 outline-none" 
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Payment Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {['Cash on Delivery', 'Online Transfer', 'Credit'].map(mode => (
                <label key={mode} className="flex items-center gap-2 p-4 rounded-2xl border border-slate-100 bg-slate-50 cursor-pointer hover:bg-white hover:border-blue-300 transition-all">
                  <input type="radio" name="paymode" className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-slate-700">{mode}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Summary & Actions */}
        <div className="bg-slate-50 p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Sale Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-slate-500 font-medium">Qty x Rate</span>
                <span className="font-bold">{qty} x {rate}</span>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Total Bill</p>
                <p className="text-4xl font-black text-blue-800 leading-tight">PKR {total.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 mt-8">
            <button 
              onClick={onSave}
              className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-500/20 active:scale-95 transition-all uppercase tracking-widest"
            >
              SAVE SALE
            </button>
            <button className="w-full py-4 bg-white text-blue-600 border-2 border-blue-600 font-black rounded-2xl hover:bg-blue-50 transition-all uppercase tracking-widest text-sm">
              GENERATE INVOICE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaleEntryView;
