
import React from 'react';
import { AppView, Truck } from '../types';

interface WarehouseInstructionViewProps {
  truck: Truck | null;
  onAction: (view: AppView) => void;
}

const WarehouseInstructionView: React.FC<WarehouseInstructionViewProps> = ({ truck, onAction }) => {
  if (!truck) return null;

  // Requirement: Large trucks are 1200 capacity. Standard delivery units are 600.
  const isFactoryTruck = truck.capacity >= 1200;

  const allActions = [
    { 
      label: 'Cross Dock to Other Truck', 
      icon: '🔄', 
      desc: 'Transfer factory load to delivery units', 
      view: AppView.CROSS_DOCK, 
      color: 'hover:border-blue-500',
      onlyFactory: true 
    },
    { 
      label: 'Spot Sale (Permit)', 
      icon: '🎫', 
      desc: 'Immediate retail sale from vehicle', 
      view: AppView.SPOT_SALE, 
      color: 'hover:border-green-500',
      onlyFactory: false 
    },
    { 
      label: 'Direct Delivery', 
      icon: '🏗️', 
      desc: 'Deliver full load to existing order', 
      view: AppView.DIRECT_DELIVERY, 
      color: 'hover:border-indigo-500',
      onlyFactory: false 
    },
    { 
      label: 'Unload to Stock', 
      icon: '📥', 
      desc: 'Offload shipment to warehouse floor', 
      view: AppView.UNLOAD_STOCK, 
      color: 'hover:border-orange-500',
      onlyFactory: true 
    },
  ];

  const visibleActions = allActions.filter(a => isFactoryTruck || !a.onlyFactory);

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="text-center">
        <h1 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-4 text-center">Authorization Gate</h1>
        <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Operational Instructions</h2>
        <div className="flex items-center justify-center gap-4 mt-8">
          <div className="bg-slate-950 px-6 py-3 rounded-2xl text-white font-black tracking-tight shadow-xl">
            {truck.number}
            <span className="ml-3 px-3 py-1 bg-white/10 rounded-lg text-[9px] text-slate-400 uppercase">{truck.capacity} CAP</span>
          </div>
          <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
          <div className="text-xl font-bold text-slate-500">{Math.max(0, truck.bags)} Bags Payload</div>
        </div>
      </header>

      <div className={`grid grid-cols-1 gap-6 ${visibleActions.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2'}`}>
        {visibleActions.map((a, i) => (
          <button
            key={i}
            onClick={() => onAction(a.view)}
            className={`group bg-white p-10 rounded-[2.5rem] border-2 border-slate-50 shadow-sm transition-all text-left flex items-start gap-8 hover:shadow-2xl hover:-translate-y-1 active:scale-95 ${a.color}`}
          >
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-5xl shadow-inner group-hover:scale-110 group-hover:bg-slate-900 group-hover:text-white transition-all duration-500">
              {a.icon}
            </div>
            <div className="flex-1 pt-2">
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2 group-hover:text-blue-600 transition-colors">{a.label}</h3>
              <p className="text-slate-500 font-medium leading-relaxed text-sm">{a.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {!isFactoryTruck && (
        <div className="p-6 bg-amber-50 border border-amber-100 rounded-3xl flex gap-4 items-center animate-in slide-in-from-bottom-4">
          <span className="text-2xl">🚧</span>
          <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest leading-relaxed">
            Standard Delivery Unit ({truck.capacity} Cap) Detected. 
            Secondary fleet restricted to direct sales and deliveries.
          </p>
        </div>
      )}
    </div>
  );
};

export default WarehouseInstructionView;
