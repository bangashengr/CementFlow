
import React, { useState } from 'react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { view: AppView.DASHBOARD, label: 'Dashboard', icon: '📊' },
    { view: AppView.TRANSIT_MONITOR, label: 'Logistics Stream', icon: '🚛' },
    { view: AppView.WAREHOUSE_CONTROL, label: 'Control Tower', icon: '🏢' },
    { view: AppView.CUSTOMER_BOOKING, label: 'Customer Orders', icon: '📝' },
    { view: AppView.FINANCE_APPROVALS, label: 'Financial Control', icon: '🏦' },
    { view: AppView.RECOVERY_DASHBOARD, label: 'Recovery & Aging', icon: '💰' },
    { view: AppView.MANAGEMENT_HUB, label: 'Infrastructure', icon: '⚙️' },
    { view: AppView.REPORTS, label: 'Reports', icon: '📄' },
  ];

  return (
    <>
      <div className="md:hidden flex items-center justify-between p-4 bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div className="font-bold tracking-tight uppercase">CEMENTFLOW</div>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 bg-slate-800 rounded-lg">
          {isOpen ? '✕' : '☰'}
        </button>
      </div>

      <aside className={`
        fixed md:sticky top-0 left-0 z-40 h-screen w-64 bg-slate-950 text-white transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={() => onNavigate(AppView.DASHBOARD)}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">C</div>
            <h1 className="font-black text-xl tracking-tight uppercase tracking-tighter">Flow<span className="text-blue-500">Pro</span></h1>
          </div>

          <nav className="space-y-1 flex-1 overflow-y-auto custom-scrollbar">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => { onNavigate(item.view); setIsOpen(false); }}
                className={`
                  w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group
                  ${currentView === item.view ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-900 hover:text-white'}
                `}
              >
                <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="font-bold text-[10px] tracking-widest uppercase">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-slate-900 mt-auto">
            <div className="flex items-center gap-3">
              <img src="https://picsum.photos/seed/fayaz/40/40" className="w-10 h-10 rounded-xl border-2 border-slate-800" alt="Avatar" />
              <div>
                <p className="font-bold text-sm">Fayaz Rehman</p>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest leading-none">Administrator</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {isOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden" onClick={() => setIsOpen(false)} />}
    </>
  );
};

export default Sidebar;
