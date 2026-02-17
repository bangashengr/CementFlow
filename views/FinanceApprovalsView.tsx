
import React, { useState } from 'react';
import { CustomerBooking, Recovery, PaymentStatus } from '../types';

interface FinanceApprovalsViewProps {
  bookings: CustomerBooking[];
  recoveries: Recovery[];
  onApprove: (type: 'BOOKING' | 'RECOVERY', id: string, action: 'APPROVE' | 'REJECT') => void;
}

const FinanceApprovalsView: React.FC<FinanceApprovalsViewProps> = ({ bookings, recoveries, onApprove }) => {
  const [tab, setTab] = useState<'VERIFICATIONS' | 'CREDIT' | 'COD'>('VERIFICATIONS');

  const pendingBookings = bookings.filter(b => b.paymentStatus === 'AWAITING_VERIFICATION');
  const pendingRecoveries = recoveries.filter(r => r.status === 'AWAITING_VERIFICATION');
  
  // Credit Watch: All Credit orders that are NOT yet VERIFIED/PAID
  const creditWatchlist = bookings.filter(b => b.paymentMode === 'Credit' && b.paymentStatus !== 'VERIFIED' && b.paymentStatus !== 'PAID' && b.deliveredBags > 0);
  
  // COD Vault: All COD orders where delivery happened but cash isn't confirmed
  const codPending = bookings.filter(b => (b.paymentStatus === 'COD_PENDING' || (b.paymentMode === 'COD' && b.paymentStatus === 'UNPAID')) && b.deliveredBags > 0);

  const calculateAging = (deliveryDate?: string) => {
    if (!deliveryDate) return 0;
    const start = new Date(deliveryDate).getTime();
    const now = new Date().getTime();
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Financial Control Hub</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Instrument Audit, Credit Aging & Cash Tracking</p>
        </div>
        <div className="flex bg-slate-200 p-1 rounded-2xl w-fit">
          <button 
            onClick={() => setTab('VERIFICATIONS')} 
            className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${tab === 'VERIFICATIONS' ? 'bg-white text-blue-700 shadow-xl' : 'text-slate-500'}`}
          >
            Instruments {(pendingBookings.length + pendingRecoveries.length) > 0 && <span className="bg-red-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">{pendingBookings.length + pendingRecoveries.length}</span>}
          </button>
          <button 
            onClick={() => setTab('CREDIT')} 
            className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${tab === 'CREDIT' ? 'bg-white text-blue-700 shadow-xl' : 'text-slate-500'}`}
          >
            Credit Watch {creditWatchlist.length > 0 && <span className="bg-orange-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">{creditWatchlist.length}</span>}
          </button>
          <button 
            onClick={() => setTab('COD')} 
            className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${tab === 'COD' ? 'bg-white text-blue-700 shadow-xl' : 'text-slate-500'}`}
          >
            COD Vault {codPending.length > 0 && <span className="bg-green-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">{codPending.length}</span>}
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden min-h-[500px]">
        {tab === 'VERIFICATIONS' && (
           <div className="animate-in slide-in-from-left-4 duration-300 p-8 space-y-10">
              <section className="space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-4">
                  <span className="w-12 h-0.5 bg-blue-600 rounded-full"></span>
                  Digital & Paper Instrument Audit
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {pendingBookings.map(b => (
                     <div key={b.id} className="bg-slate-50 rounded-[2.5rem] border border-slate-100 overflow-hidden flex flex-col group hover:shadow-2xl transition-all">
                        <div className="p-8 space-y-4 flex-1">
                           <div className="flex justify-between items-center">
                              <span className={`px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest ${b.paymentMode === 'Cheque' ? 'bg-indigo-600 text-white' : 'bg-blue-600 text-white'}`}>
                                {b.paymentMode}
                              </span>
                              <span className="text-[10px] font-black text-slate-400 uppercase">#{b.id}</span>
                           </div>
                           <h4 className="text-xl font-black text-slate-900 tracking-tight">{b.name}</h4>
                           
                           <div className="p-4 bg-white/60 rounded-2xl border border-slate-100 space-y-2">
                             <div className="flex justify-between items-center">
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Amount</p>
                               <p className="text-lg font-black text-blue-700">PKR {(b.deliveredBags * b.ratePerBag).toLocaleString()}</p>
                             </div>
                             {b.transactionId && <p className="text-[10px] font-black text-slate-500">TRX: {b.transactionId}</p>}
                             {b.chequeNo && <p className="text-[10px] font-black text-slate-500">{b.bankName} • {b.chequeNo}</p>}
                           </div>

                           {b.paymentProofUrl && (
                             <div className="h-48 bg-slate-200 rounded-2xl overflow-hidden border border-slate-300 relative group cursor-zoom-in mt-4">
                                <img src={b.paymentProofUrl} className="w-full h-full object-cover" alt="Proof" />
                             </div>
                           )}
                        </div>
                        <div className="p-4 bg-white border-t border-slate-200 flex gap-2">
                           <button onClick={() => onApprove('BOOKING', b.id, 'APPROVE')} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase hover:bg-green-700 transition-all">Approve</button>
                           <button onClick={() => onApprove('BOOKING', b.id, 'REJECT')} className="px-6 py-3 bg-red-100 text-red-600 rounded-xl font-black text-[10px] uppercase hover:bg-red-200 transition-all">Reject</button>
                        </div>
                     </div>
                   ))}

                   {pendingRecoveries.map(r => (
                     <div key={r.id} className="bg-orange-50/30 rounded-[2.5rem] border border-orange-100 overflow-hidden flex flex-col group hover:shadow-2xl transition-all">
                        <div className="p-8 space-y-4 flex-1">
                           <div className="flex justify-between items-center">
                              <span className={`px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest ${r.mode === 'Cheque' ? 'bg-indigo-600 text-white' : 'bg-orange-600 text-white'}`}>
                                {r.mode} RECOVERY
                              </span>
                              <span className="text-[10px] font-black text-slate-400 uppercase">#{r.id}</span>
                           </div>
                           <h4 className="text-xl font-black text-slate-900 tracking-tight">{r.customerName}</h4>
                           <p className="text-2xl font-black text-green-700">PKR {r.amount.toLocaleString()}</p>
                           {r.proofUrl && (
                             <div className="h-32 bg-slate-200 rounded-xl overflow-hidden mt-4">
                                <img src={r.proofUrl} className="w-full h-full object-cover" alt="Proof" />
                             </div>
                           )}
                        </div>
                        <div className="p-4 bg-white border-t border-orange-100 flex gap-2">
                           <button onClick={() => onApprove('RECOVERY', r.id, 'APPROVE')} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase hover:bg-green-700 transition-all">Clear Recovery</button>
                        </div>
                     </div>
                   ))}

                   {(pendingBookings.length === 0 && pendingRecoveries.length === 0) && (
                      <div className="col-span-full py-24 text-center opacity-30">
                        <p className="text-7xl mb-6">🎯</p>
                        <p className="font-black text-xs uppercase tracking-[0.5em] italic text-slate-900">Audit Desk Clear</p>
                      </div>
                   )}
                </div>
              </section>
           </div>
        )}

        {tab === 'CREDIT' && (
           <div className="animate-in slide-in-from-right-4 duration-300">
             <div className="p-8 border-b border-slate-50 bg-orange-50/30 flex items-center justify-between">
                <h3 className="text-xs font-black text-orange-900 uppercase tracking-widest">Credit Exposure Watchlist</h3>
                <div className="flex gap-4">
                  <span className="flex items-center gap-1 text-[9px] font-black text-slate-500 uppercase"><span className="w-2 h-2 rounded-full bg-green-500"></span> 0-15 Days</span>
                  <span className="flex items-center gap-1 text-[9px] font-black text-slate-500 uppercase"><span className="w-2 h-2 rounded-full bg-orange-500"></span> 16-30 Days</span>
                  <span className="flex items-center gap-1 text-[9px] font-black text-slate-500 uppercase"><span className="w-2 h-2 rounded-full bg-red-600"></span> 30+ Days</span>
                </div>
             </div>
             <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Order ID</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Customer Entity</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Aging</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Outstanding Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {creditWatchlist.map(o => {
                     const days = calculateAging(o.deliveryDate);
                     return (
                       <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-8 py-6 font-black text-slate-400 text-xs italic">#{o.id}</td>
                          <td className="px-8 py-6">
                            <p className="font-black text-slate-900 text-lg">{o.name}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Delivered: {o.deliveryDate}</p>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <span className={`px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest ${days > 30 ? 'bg-red-100 text-red-700 animate-pulse' : days > 15 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                              {days} Days
                            </span>
                          </td>
                          <td className="px-8 py-6">
                             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-lg">CREDIT_SALES</span>
                          </td>
                          <td className="px-8 py-6 text-right font-black text-slate-900 tracking-tight text-xl">PKR {(o.deliveredBags * o.ratePerBag).toLocaleString()}</td>
                       </tr>
                     );
                   })}
                   {creditWatchlist.length === 0 && (
                      <tr><td colSpan={5} className="py-24 text-center text-slate-300 font-black uppercase tracking-widest italic">No credit receivables detected</td></tr>
                   )}
                </tbody>
             </table>
           </div>
        )}

        {tab === 'COD' && (
           <div className="animate-in slide-in-from-bottom-4 duration-300">
             <div className="p-8 border-b border-slate-50 bg-green-50/30 flex items-center justify-between">
                <h3 className="text-xs font-black text-green-900 uppercase tracking-widest">COD Vault - Awaiting Collector Deposit</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase italic">Cash must be collected from drivers/agents upon return</p>
             </div>
             <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400">
                   <tr>
                      <th className="px-8 py-5">Order Ref</th>
                      <th className="px-8 py-5">Customer & Location</th>
                      <th className="px-8 py-5 text-center">Bags</th>
                      <th className="px-8 py-5 text-right">Collection Value</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {codPending.map(p => (
                     <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-8 py-8 font-black text-slate-900 tracking-tighter text-xl italic">{p.id}</td>
                        <td className="px-8 py-8">
                           <p className="font-black text-slate-800 uppercase tracking-tight">{p.name}</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{p.address}</p>
                        </td>
                        <td className="px-8 py-8 text-center font-black text-slate-900">{p.deliveredBags}</td>
                        <td className="px-8 py-8 text-right">
                           <p className="font-black text-slate-900 tracking-tighter text-xl text-green-700">
                              PKR {(p.deliveredBags * p.ratePerBag).toLocaleString()}
                           </p>
                           <span className="inline-block px-3 py-1 rounded-lg font-black text-[8px] uppercase tracking-widest border border-green-200 bg-green-50 text-green-600 mt-1 animate-pulse">
                              AWAITING CASH
                           </span>
                        </td>
                        <td className="px-8 py-8 text-right">
                           <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => onApprove('BOOKING', p.id, 'APPROVE')}
                                className="px-6 py-3 bg-green-600 text-white rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg active:scale-95"
                              >
                                Verify Deposit
                              </button>
                              <button 
                                onClick={() => onApprove('BOOKING', p.id, 'REJECT')}
                                className="px-6 py-3 bg-slate-100 text-red-600 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-red-50 transition-all active:scale-95"
                              >
                                Flag Discrepancy
                              </button>
                           </div>
                        </td>
                     </tr>
                   ))}
                   {codPending.length === 0 && (
                      <tr><td colSpan={5} className="py-24 text-center text-slate-300 font-black uppercase tracking-widest italic">No pending COD collections</td></tr>
                   )}
                </tbody>
             </table>
           </div>
        )}
      </div>
    </div>
  );
};

export default FinanceApprovalsView;
