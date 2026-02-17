
import React from 'react';
import { AppView } from '../types';

interface ReportsViewProps {
  onNavigate: (view: AppView) => void;
}

const ReportsView: React.FC<ReportsViewProps> = ({ onNavigate }) => {
  const reports = [
    { title: 'Lucky Cement Ledger', icon: '📜', color: 'bg-blue-50 text-blue-600' },
    { title: 'Customer Outstanding', icon: '📋', color: 'bg-red-50 text-red-600' },
    { title: 'Recovery Performance', icon: '📈', color: 'bg-green-50 text-green-600' },
    { title: 'Trip Profitability', icon: '⛽', color: 'bg-orange-50 text-orange-600' },
    { title: 'Expense Summary', icon: '📊', color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Reports</h1>
          <p className="text-slate-500">Generate, view and export comprehensive business data.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-red-600 text-white font-bold rounded-2xl shadow-lg shadow-red-500/20 hover:bg-red-700 transition-all text-sm">EXPORT PDF</button>
          <button className="px-6 py-3 bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-500/20 hover:bg-green-700 transition-all text-sm">EXCEL</button>
        </div>
      </header>

      {/* Special Feature: Veo Animation */}
      <div className="p-8 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl text-white shadow-2xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="flex-1 relative z-10">
          <h2 className="text-3xl font-black mb-2">AI Site Visualization</h2>
          <p className="text-blue-100 text-lg mb-6 max-w-md">Animate project site photos with Veo to track visual progress over time.</p>
          <button 
            onClick={() => onNavigate(AppView.VEO_ANIMATE)}
            className="px-8 py-4 bg-white text-blue-700 font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest"
          >
            ANIMATE SITE IMAGE
          </button>
        </div>
        <div className="w-full md:w-64 h-48 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-center text-6xl shadow-inner animate-pulse">
          🎬
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((rpt, i) => (
          <div key={i} className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm hover:shadow-xl transition-all group cursor-pointer flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${rpt.color} rounded-2xl flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform`}>
                {rpt.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{rpt.title}</h3>
            </div>
            <div className="text-slate-300 group-hover:text-blue-500 text-2xl font-black">
              →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsView;
