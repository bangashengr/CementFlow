
import React from 'react';
import { AppView, CustomerBooking, Truck } from '../types';

interface BookingAssignmentDashboardProps {
  booking: CustomerBooking | null;
  warehouseStock: number;
  trucksAtWH: Truck[];
  onAction: (view: AppView) => void;
}

const BookingAssignmentDashboard: React.FC<BookingAssignmentDashboardProps> = ({ booking, warehouseStock, trucksAtWH, onAction }) => {
  if (!booking) return null;

  // Fix: Changed totalBags to bagsRequired
  const deliveredPercent = (booking.deliveredBags / booking.bagsRequired) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Delivery Assignment</h1>
          <p className="text-slate-500 font-medium">Assigning stock to Booking <span className="text-blue-600 font-bold">#{booking.id}</span></p>
        </div>
        <div className="px-6 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm text-right">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fulfillment Status</p>
          <div className="flex items-center gap-3">
             <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${deliveredPercent}%` }}></div>
             </div>
             <span className="font-black text-slate-900">{deliveredPercent.toFixed(0)}%</span>
          </div>
        </div>
      </header>

      <div className="bg-slate-950 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full"></div>
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Customer</p>
            {/* Fix: Changed customerName to name */}
            <p className="text-xl font-bold">{booking.name}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Required</p>
            {/* Fix: Changed totalBags to bagsRequired */}
            <p className="text-xl font-black">{booking.bagsRequired} <span className="text-xs uppercase text-slate-500 font-medium">Bags</span></p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Delivered</p>
            <p className="text-xl font-black text-green-400">{booking.deliveredBags} <span className="text-xs uppercase text-slate-500 font-medium">Bags</span></p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Remaining</p>
            {/* Fix: Changed totalBags to bagsRequired */}
            <p className="text-xl font-black text-orange-400">{booking.bagsRequired - booking.deliveredBags} <span className="text-xs uppercase text-slate-500 font-medium">Bags</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-6">
           <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
             <span className="w-8 h-[2px] bg-blue-600 rounded-full"></span>
             Available Fulfillment Options
           </h2>
           
           <div className="grid grid-cols-1 gap-4">
              <button onClick={() => onAction(AppView.ASSIGN_STOCK)} className="group bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-600 transition-all text-left flex items-center gap-6">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner">📦</div>
                <div className="flex-1">
                   <h3 className="font-black text-lg uppercase tracking-tight text-slate-900 group-hover:text-blue-600">Assign From Warehouse Stock</h3>
                   <p className="text-sm text-slate-500">Pick from existing floor inventory</p>
                </div>
                <div className="text-2xl text-slate-300 group-hover:text-blue-600">→</div>
              </button>

              <button onClick={() => onAction(AppView.ASSIGN_TRUCK)} className="group bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-600 transition-all text-left flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">🚛</div>
                <div className="flex-1">
                   <h3 className="font-black text-lg uppercase tracking-tight text-slate-900 group-hover:text-indigo-600">Assign From Loaded Truck</h3>
                   <p className="text-sm text-slate-500">Split load from standing fleet</p>
                </div>
                <div className="text-2xl text-slate-300 group-hover:text-indigo-600">→</div>
              </button>

              <button disabled className="group bg-slate-50 p-8 rounded-3xl border border-slate-100 transition-all text-left flex items-center gap-6 opacity-60 cursor-not-allowed">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-3xl shadow-inner">🛰️</div>
                <div className="flex-1">
                   <h3 className="font-black text-lg uppercase tracking-tight text-slate-400">Assign From Incoming Truck</h3>
                   <p className="text-sm text-slate-400">Pre-assign from factory transit</p>
                </div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-widest italic">Disabled</div>
              </button>
           </div>
        </section>

        <section className="space-y-6">
           <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
             Live Context
           </h2>
           <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-sm">
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                 <p className="text-xs font-bold text-slate-500 uppercase">WH Stock</p>
                 <p className="font-black text-xl text-blue-600">{warehouseStock.toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                 <p className="text-xs font-bold text-slate-500 uppercase">Loaded Trucks</p>
                 <p className="font-black text-xl text-slate-900">{trucksAtWH.length}</p>
              </div>
              <div className="flex justify-between items-center">
                 <p className="text-xs font-bold text-slate-500 uppercase">Arriving Soon</p>
                 <p className="font-black text-xl text-orange-500">2</p>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

export default BookingAssignmentDashboard;
