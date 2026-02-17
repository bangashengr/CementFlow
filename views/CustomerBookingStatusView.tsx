
import React from 'react';
import { CustomerBooking } from '../types';

interface CustomerBookingStatusViewProps {
  bookings: CustomerBooking[];
  onAssign: (booking: CustomerBooking) => void;
  onDetail: (booking: CustomerBooking) => void;
}

const CustomerBookingStatusView: React.FC<CustomerBookingStatusViewProps> = ({ bookings, onAssign, onDetail }) => {
  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Customer Bookings</h1>
          <p className="text-slate-500 font-medium tracking-wide uppercase text-xs">Distribution Fulfillment Tracking</p>
        </div>
        <button 
          onClick={() => (window as any).location.reload()} // Placeholder for add new
          className="px-6 py-3 bg-blue-600 text-white font-black rounded-2xl shadow-lg hover:bg-blue-700 transition-all text-xs tracking-widest"
        >
          NEW BOOKING
        </button>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-950 text-white">
            <tr>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">ID & Type</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Customer</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Req / Del</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Progress</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((b) => {
              // Fix: Changed totalBags to bagsRequired
              const remaining = b.bagsRequired - b.deliveredBags;
              // Fix: Changed totalBags to bagsRequired
              const percent = (b.deliveredBags / b.bagsRequired) * 100;
              return (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-6">
                    <p className="font-black text-slate-900">{b.id}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{b.type}</p>
                  </td>
                  <td className="px-8 py-6">
                    {/* Fix: Changed customerName to name */}
                    <p className="font-bold text-slate-800">{b.name}</p>
                    {/* Fix: Changed location to address */}
                    <p className="text-xs text-slate-500 truncate max-w-[150px]">{b.address}</p>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className="flex flex-col">
                       {/* Fix: Changed totalBags to bagsRequired */}
                       <span className="font-black text-slate-900">{b.bagsRequired}</span>
                       <span className="text-[10px] font-black text-green-600">/{b.deliveredBags}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-1">
                      <div className={`h-full transition-all ${percent === 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${percent}%` }}></div>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{percent.toFixed(0)}% FULFILLED</span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                       <button onClick={() => onDetail(b)} className="p-3 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all text-slate-600">👁️</button>
                       {remaining > 0 ? (
                         <button onClick={() => onAssign(b)} className="px-4 py-2.5 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-500/10">Assign</button>
                       ) : (
                         <span className="px-4 py-2.5 bg-green-50 text-green-700 rounded-xl font-black text-[10px] uppercase tracking-widest">Closed</span>
                       )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerBookingStatusView;
