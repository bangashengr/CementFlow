
import React from 'react';
import { CustomerBooking, Assignment } from '../types';

interface DeliverySplitSummaryViewProps {
  booking: CustomerBooking | null;
  assignments: Assignment[];
  onAssignMore: () => void;
}

const DeliverySplitSummaryView: React.FC<DeliverySplitSummaryViewProps> = ({ booking, assignments, onAssignMore }) => {
  if (!booking) return null;

  const remaining = booking.bagsRequired - assignments.reduce((acc, curr) => acc + curr.bags, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Delivery Split Summary</h1>
          <p className="text-slate-500 font-medium">Tracking resource allocation for <span className="text-blue-600 font-bold">{booking.name}</span></p>
        </div>
        <div className={`px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest ${remaining <= 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
          {remaining <= 0 ? 'Fully Fulfilled' : 'Staggered Pipeline'}
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-950 text-white">
            <tr>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Resource / Truck</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Source Type</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Bags</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assignments.length > 0 ? assignments.map((a, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-6 font-black text-lg text-slate-800 tracking-tight">{a.truckId}</td>
                <td className="px-8 py-6">
                  {/* Fix: Changed check from 'Warehouse' to 'Stock' to match enum type in types.ts */}
                  <span className={`px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-widest ${a.source === 'Stock' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'}`}>
                    {a.source}
                  </span>
                </td>
                <td className="px-8 py-6 text-center font-black text-xl text-slate-900">{a.bags}</td>
                <td className="px-8 py-6 text-right">
                  <span className="flex items-center gap-2 justify-end text-blue-600 font-black text-[10px] uppercase tracking-widest">
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                    Assigned
                  </span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="px-8 py-16 text-center text-slate-400 font-bold uppercase tracking-widest italic">No assignments made yet</td>
              </tr>
            )}
          </tbody>
          <tfoot className="bg-slate-50">
            <tr>
              <td colSpan={2} className="px-8 py-6 text-right font-black text-[10px] uppercase tracking-widest text-slate-400">Remaining Bags to Deliver</td>
              <td className="px-8 py-6 text-center font-black text-2xl text-orange-600 tracking-tighter">{remaining}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex gap-4">
        {remaining > 0 && (
          <button 
            onClick={onAssignMore}
            className="flex-1 py-5 bg-blue-600 text-white font-black uppercase tracking-[0.2em] rounded-[2rem] shadow-xl hover:bg-blue-700 transition-all active:scale-95"
          >
            ASSIGN MORE
          </button>
        )}
        <button 
          className="flex-1 py-5 bg-slate-950 text-white font-black uppercase tracking-[0.2em] rounded-[2rem] shadow-xl hover:bg-slate-800 transition-all active:scale-95"
        >
          CLOSE BOOKING
        </button>
      </div>
    </div>
  );
};

export default DeliverySplitSummaryView;
