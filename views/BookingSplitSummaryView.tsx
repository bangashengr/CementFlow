
import React from 'react';
import { CustomerBooking, Assignment } from '../types';

interface BookingSplitSummaryViewProps {
  booking: CustomerBooking | null;
  assignments: Assignment[];
  onAssignMore: () => void;
  onClose: () => void;
}

const BookingSplitSummaryView: React.FC<BookingSplitSummaryViewProps> = ({ booking, assignments, onAssignMore, onClose }) => {
  if (!booking) return null;

  // Fix: Changed totalBags to bagsRequired
  const remaining = booking.bagsRequired - booking.deliveredBags;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Fulfillment Split</h1>
          <p className="text-slate-500 font-medium tracking-wide">Multi-source summary for Booking <span className="text-blue-600 font-bold">#{booking.id}</span></p>
        </div>
        <div className={`px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest ${remaining === 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
          {remaining === 0 ? 'Fully Assigned' : 'Partially Fulfilled'}
        </div>
      </header>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
           <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assignment Logistics</h2>
           <p className="text-sm font-bold text-slate-900">Remaining to Deliver: <span className="text-orange-600 ml-2">{remaining} Bags</span></p>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-slate-950 text-white">
            <tr>
              <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Resource</th>
              <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Source Type</th>
              <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Bags</th>
              <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assignments.length > 0 ? assignments.map((a, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-6">
                  {/* Fix: Changed truckNo to truckId to match Assignment type */}
                  <p className="font-black text-slate-900 tracking-tight">{a.truckId}</p>
                </td>
                <td className="px-8 py-6">
                  {/* Fix: Source 'Stock' is used in assignments */}
                  <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${a.source === 'Stock' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'}`}>
                    {a.source}
                  </span>
                </td>
                <td className="px-8 py-6 text-center">
                  <span className="font-black text-lg text-slate-800">{a.bags}</span>
                </td>
                <td className="px-8 py-6 text-right">
                  <span className={`flex items-center gap-2 justify-end font-bold text-xs ${a.status === 'Delivered' ? 'text-green-600' : 'text-blue-500'}`}>
                    {a.status === 'Delivered' ? '✅ Dropped' : '🕒 In Transit'}
                  </span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="px-8 py-12 text-center text-slate-400 italic font-medium">No assignments yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex gap-4">
        {remaining > 0 && (
          <button 
            onClick={onAssignMore}
            className="flex-1 py-4 bg-blue-600 text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl hover:bg-blue-700 transition-all active:scale-95"
          >
            ASSIGN MORE
          </button>
        )}
        <button 
          onClick={onClose}
          className="flex-1 py-4 bg-slate-900 text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl hover:bg-slate-800 transition-all active:scale-95"
        >
          CLOSE BOOKING
        </button>
      </div>
    </div>
  );
};

export default BookingSplitSummaryView;
