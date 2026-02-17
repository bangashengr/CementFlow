
import React, { useState } from 'react';
import { CompanyBooking } from '../types';

interface DispatchViewProps {
  bookings: CompanyBooking[];
  onBack: () => void;
  onStart: () => void;
}

const DispatchView: React.FC<DispatchViewProps> = ({ bookings, onBack, onStart }) => {
  const [selectedBooking, setSelectedBooking] = useState<string>(bookings[0]?.id || '');
  const [transportType, setTransportType] = useState<'OWN' | 'RENTAL' | 'BIG_TRUCK'>('OWN');

  const activeBooking = bookings.find(b => b.id === selectedBooking);

  return (
    <div className="max-w-2xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dispatch & Transport</h1>
        <p className="text-slate-500">Assign vehicles and drivers for delivery.</p>
      </header>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-8 space-y-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Select Booking</label>
            <select 
              value={selectedBooking}
              onChange={(e) => setSelectedBooking(e.target.value)}
              className="w-full border border-slate-200 p-4 rounded-2xl font-bold text-blue-700 bg-slate-50 appearance-none outline-none focus:border-blue-500"
            >
              {bookings.map(b => (
                <option key={b.id} value={b.id}>{b.id} ({b.date})</option>
              ))}
            </select>
          </div>

          <div className="p-6 bg-blue-50 rounded-2xl flex items-center justify-between border border-blue-100">
            <div>
              <p className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">Remaining Bags</p>
              {/* Fix: CompanyBooking uses bags and assignedBags instead of remainingQty */}
              <p className="text-3xl font-black text-blue-900">{(activeBooking?.bags || 0) - (activeBooking?.assignedBags || 0)} <span className="text-lg font-bold">Bags</span></p>
            </div>
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">
              🏗
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider block">Transport Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'OWN', label: 'Own Truck', icon: '🏢' },
                { id: 'RENTAL', label: 'Rental Truck', icon: '🤝' },
                { id: 'BIG_TRUCK', label: 'Big Truck (Direct)', icon: '🚛' }
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setTransportType(type.id as any)}
                  className={`
                    flex items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all font-bold
                    ${transportType === type.id ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'}
                  `}
                >
                  <span>{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Truck Number</label>
              <input type="text" className="w-full border border-slate-200 p-4 rounded-2xl outline-none focus:border-blue-500 font-bold uppercase" placeholder="ABC-1234" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Rental Amount</label>
              <input 
                type="number" 
                disabled={transportType !== 'RENTAL'}
                className="w-full border border-slate-200 p-4 rounded-2xl outline-none focus:border-blue-500 font-bold bg-slate-50 disabled:opacity-50" 
                placeholder="0.00" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Driver Name</label>
              <input type="text" className="w-full border border-slate-200 p-4 rounded-2xl outline-none focus:border-blue-500 font-bold" placeholder="Full Name" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Driver Contact</label>
              <input type="text" className="w-full border border-slate-200 p-4 rounded-2xl outline-none focus:border-blue-500 font-bold" placeholder="+92 XXX XXXXXXX" />
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
          <button 
            onClick={onStart}
            className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
          >
            START TRIP
          </button>
          <button 
            onClick={onBack}
            className="px-8 py-4 bg-white text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all"
          >
            BACK
          </button>
        </div>
      </div>
    </div>
  );
};

export default DispatchView;
