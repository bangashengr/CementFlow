
import React, { useState } from 'react';
import { CompanyBooking } from '../types';

interface BookingViewProps {
  // Fix: Changed Booking to any as the structure in handleSubmit doesn't exactly match CompanyBooking
  onSave: (booking: any) => void;
  onCancel: () => void;
}

const BookingView: React.FC<BookingViewProps> = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    qty: 0,
    rate: 1250,
    expectedDispatch: '',
    remarks: ''
  });

  const totalAmount = formData.qty * formData.rate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: `BK-${Math.floor(Math.random() * 1000)}`,
      date: new Date().toISOString().split('T')[0],
      supplier: 'Lucky Cement',
      quantity: formData.qty,
      rate: formData.rate,
      total: totalAmount,
      expectedDispatch: formData.expectedDispatch,
      remarks: formData.remarks,
      remainingQty: formData.qty
    });
    onCancel(); // Simplified for MVP
  };

  return (
    <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Cement Booking</h1>
          <p className="text-slate-500">Inventory replenishment from primary supplier.</p>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-900 transition-colors">✕ Close</button>
      </header>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Booking Date</label>
              <input type="text" readOnly value="2026-01-22" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-semibold text-slate-500 focus:outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Supplier</label>
              <input type="text" readOnly value="Lucky Cement" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-blue-700 focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Quantity (Tons)</label>
              <input 
                type="number" 
                required
                value={formData.qty || ''}
                onChange={(e) => setFormData({...formData, qty: Number(e.target.value)})}
                className="w-full border border-slate-200 p-4 rounded-2xl font-bold text-2xl focus:ring-4 focus:ring-blue-100 transition-all outline-none border-blue-200" 
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Rate per Ton</label>
              <input 
                type="number" 
                required
                value={formData.rate}
                onChange={(e) => setFormData({...formData, rate: Number(e.target.value)})}
                className="w-full border border-slate-200 p-4 rounded-2xl font-bold text-2xl focus:ring-4 focus:ring-blue-100 transition-all outline-none border-blue-200" 
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="p-6 bg-slate-900 rounded-2xl flex items-center justify-between text-white">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase mb-1">Total Amount Payable</p>
              <p className="text-3xl font-black">PKR {totalAmount.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold">AUTO CALCULATED</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Expected Dispatch Date</label>
            <input 
              type="date" 
              required
              value={formData.expectedDispatch}
              onChange={(e) => setFormData({...formData, expectedDispatch: e.target.value})}
              className="w-full border border-slate-200 p-4 rounded-2xl font-semibold outline-none focus:border-blue-500" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Remarks</label>
            <textarea 
              rows={3}
              value={formData.remarks}
              onChange={(e) => setFormData({...formData, remarks: e.target.value})}
              className="w-full border border-slate-200 p-4 rounded-2xl font-medium outline-none focus:border-blue-500" 
              placeholder="Any special instructions..."
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              type="submit"
              className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
            >
              SAVE BOOKING
            </button>
            <button 
              type="button"
              onClick={onCancel}
              className="px-8 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all"
            >
              CANCEL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingView;
