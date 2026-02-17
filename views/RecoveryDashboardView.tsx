
import React from 'react';
import { Recovery, Customer } from '../types';

interface RecoveryDashboardViewProps {
  customers: Customer[];
  onInitiateRecovery: (customer: Customer) => void;
}

const RecoveryDashboardView: React.FC<RecoveryDashboardViewProps> = ({ customers, onInitiateRecovery }) => {
  // Simulate aging by adding random days for demo
  const agedCustomers = customers
    .filter(c => c.currentBalance > 0)
    .map(c => ({
      ...c,
      daysDue: Math.floor(Math.random() * 95) // Randomized for demo
    }));

  const getAgingConfig = (days: number) => {
    if (days <= 15) return { label: 'Current', color: 'bg-green-100 text-green-700', border: 'border-green-200' };
    if (days <= 30) return { label: 'Follow-up', color: 'bg-yellow-100 text-yellow-700', border: 'border-yellow-200' };
    if (days <= 60) return { label: 'Overdue', color: 'bg-orange-100 text-orange-700', border: 'border-orange-200' };
    return { label: 'CRITICAL', color: 'bg-red-100 text-red-700 animate-pulse', border: 'border-red-200' };
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Receivables Aging</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Credit Exposure & Recovery Pipeline</p>
        </div>
        <div className="bg-white px-8 py-5 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-8">
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Outstanding</p>
              <p className="text-3xl font-black text-red-600 tracking-tighter">
                PKR {agedCustomers.reduce((acc, c) => acc + c.currentBalance, 0).toLocaleString()}
              </p>
           </div>
        </div>
      </header>

      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
           <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer Aging Ledger</h2>
           <div className="flex gap-2">
              <span className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase"><span className="w-2 h-2 rounded-full bg-green-500"></span> Current</span>
              <span className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase ml-2"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> 16-30</span>
              <span className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase ml-2"><span className="w-2 h-2 rounded-full bg-orange-500"></span> 31-60</span>
              <span className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase ml-2"><span className="w-2 h-2 rounded-full bg-red-500"></span> 61+</span>
           </div>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Customer Entity</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Aging Bracket</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Days Overdue</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Outstanding Balance</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Recovery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {agedCustomers.map((c) => {
              const config = getAgingConfig(c.daysDue);
              return (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-8">
                    <p className="font-black text-xl text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">{c.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{c.address}</p>
                  </td>
                  <td className="px-8 py-8">
                    <span className={`px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest border ${config.color} ${config.border}`}>
                      {config.label}
                    </span>
                  </td>
                  <td className="px-8 py-8 text-center font-black text-slate-400 tabular-nums">
                    {c.daysDue}
                  </td>
                  <td className="px-8 py-8 text-right">
                    <p className="text-2xl font-black text-slate-900 tracking-tighter">PKR {c.currentBalance.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-8 text-right">
                    <button 
                      onClick={() => onInitiateRecovery(c)}
                      className="px-6 py-3 bg-slate-950 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all shadow-lg active:scale-95"
                    >
                      Record Visit
                    </button>
                  </td>
                </tr>
              );
            })}
            {agedCustomers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-24 text-center text-slate-300 font-black uppercase tracking-widest italic">
                  All receivables are cleared
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecoveryDashboardView;
