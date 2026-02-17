
import React, { useState } from 'react';
import { AppView, Truck, CementBrand } from '../types';

interface DashboardViewProps {
  trucks: Truck[];
  availableBags: Record<CementBrand, number>;
  luckyBalance: number;
  onNavigate: (view: AppView, tab?: string) => void;
}

type InsightType = 'TRANSIT' | 'WAREHOUSE' | 'DELIVERY' | 'STOCK' | null;

const DashboardView: React.FC<DashboardViewProps> = ({ trucks, availableBags, luckyBalance, onNavigate }) => {
  const [activeInsight, setActiveInsight] = useState<InsightType>(null);

  const totalSafeStock = Object.values(availableBags).reduce((acc, v) => acc + v, 0);
  const inTransitTrucks = trucks.filter(t => t.status === 'In Transit');
  const loadedAtWHTrucks = trucks.filter(t => t.status === 'Loaded' && t.bags > 0);
  const outDeliveryTrucks = trucks.filter(t => t.status === 'Out for Delivery');

  // Convert to Tons helper
  const toTons = (bags: number) => (bags / 20).toFixed(1);

  const cards = [
    { 
      id: 'TRANSIT',
      label: 'Lifting Tons (Co → WH)', 
      count: toTons(inTransitTrucks.reduce((a, t) => a + t.bags, 0)), 
      unit: 'TONS',
      icon: '🚛', 
      color: 'bg-orange-500', 
      view: AppView.TRANSIT_MONITOR,
      data: inTransitTrucks
    },
    { 
      id: 'WAREHOUSE',
      label: 'Standing Tons (Arrived)', 
      count: toTons(loadedAtWHTrucks.reduce((a, t) => a + t.bags, 0)), 
      unit: 'TONS',
      icon: '🏢', 
      color: 'bg-indigo-600', 
      view: AppView.WAREHOUSE_CONTROL,
      tab: 'Loaded',
      data: loadedAtWHTrucks
    },
    { 
      id: 'DELIVERY',
      label: 'Fulfillment Tons (Sales)', 
      count: toTons(outDeliveryTrucks.reduce((a, t) => a + t.bags, 0)), 
      unit: 'TONS',
      icon: '📍', 
      color: 'bg-green-500', 
      view: AppView.DELIVERY_MONITOR,
      data: outDeliveryTrucks
    },
    { 
      id: 'STOCK',
      label: 'Inventory Tons (Store)', 
      count: toTons(totalSafeStock), 
      unit: 'TONS',
      icon: '📦', 
      color: 'bg-blue-500', 
      view: AppView.WAREHOUSE_CONTROL,
      tab: 'Monitor',
      data: [] 
    },
  ];

  const actions = [
    { label: 'Company Booking', view: AppView.COMPANY_BOOKING, icon: '🏢' },
    { label: 'Transit Monitor', view: AppView.TRANSIT_MONITOR, icon: '🛰️' },
    { label: 'Control Tower', view: AppView.WAREHOUSE_CONTROL, icon: '📦' },
    { label: 'Customer Orders', view: AppView.CUSTOMER_BOOKING, icon: '📝' },
    { label: 'Infrastructure', view: AppView.MANAGEMENT_HUB, icon: '⚙️' },
    { label: 'Recovery Hub', view: AppView.RECOVERY_DASHBOARD, icon: '💰' },
    { label: 'Reports', view: AppView.REPORTS, icon: '📄' },
  ];

  const quickAdds = [
    { label: 'Register Truck', view: AppView.MANAGEMENT_HUB, icon: '🚚' },
    { label: 'New Customer', view: AppView.MANAGEMENT_HUB, icon: '👤' },
  ];

  const selectedInsight = cards.find(c => c.id === activeInsight);

  return (
    <div className="space-y-10 animate-in fade-in duration-500 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Strategic Dashboard</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Live Multi-Brand Tonnage Oversight</p>
        </div>
        <div className="bg-slate-950 p-6 rounded-3xl text-white shadow-2xl flex flex-col items-end border border-slate-800">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payable Supplier Balance</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-500 tracking-tighter">{luckyBalance.toLocaleString()}</span>
            <span className="text-xs font-bold text-slate-600 uppercase">PKR</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c, i) => (
          <div 
            key={i} 
            onClick={() => setActiveInsight(c.id as InsightType)}
            className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-2xl hover:-translate-y-1 transition-all group cursor-pointer active:scale-95"
          >
            <div className={`w-14 h-14 ${c.color} rounded-2xl flex items-center justify-center text-white text-3xl mb-6 shadow-xl shadow-slate-200 group-hover:scale-110 transition-transform`}>
              {c.icon}
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{c.label}</p>
                <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{c.count} <span className="text-xs text-slate-400">{c.unit}</span></h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all">
                +
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <section className="lg:col-span-3">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8 flex items-center gap-4">
            <span className="w-12 h-0.5 bg-blue-600 rounded-full"></span>
            Control Action Center
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {actions.map((a, i) => (
              <button
                key={i}
                onClick={() => onNavigate(a.view)}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-950 hover:text-white hover:border-slate-950 transition-all group flex flex-col items-center gap-4 active:scale-95"
              >
                <span className="text-4xl group-hover:scale-125 transition-transform duration-500">{a.icon}</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">{a.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8 flex items-center gap-4">
            Quick Setup
          </h2>
          <div className="space-y-4">
            {quickAdds.map((qa, i) => (
              <button
                key={i}
                onClick={() => onNavigate(qa.view)}
                className="w-full bg-blue-600 p-6 rounded-[2rem] text-white shadow-xl hover:bg-blue-700 transition-all active:scale-95 flex items-center gap-4"
              >
                <span className="text-3xl">{qa.icon}</span>
                <span className="font-black text-[10px] uppercase tracking-[0.2em]">{qa.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {selectedInsight && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden relative border border-slate-200 animate-in slide-in-from-bottom-10">
            <div className={`h-3 ${selectedInsight.color}`}></div>
            <button 
              onClick={() => setActiveInsight(null)}
              className="absolute top-8 right-8 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-900 transition-all"
            >
              ✕
            </button>
            <div className="p-10 space-y-8">
              <header className="flex items-center gap-6">
                <div className={`w-20 h-20 ${selectedInsight.color} rounded-3xl flex items-center justify-center text-4xl text-white shadow-2xl`}>
                  {selectedInsight.icon}
                </div>
                <div>
                  <h2 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">{selectedInsight.id} INSIGHT</h2>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{selectedInsight.label}</p>
                </div>
              </header>
              <div className="max-h-[350px] overflow-y-auto custom-scrollbar pr-2">
                {selectedInsight.id === 'STOCK' ? (
                  <div className="space-y-4">
                    <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl mb-4">
                       <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Warehouse Inventory</p>
                       <p className="text-4xl font-black text-blue-900">{(totalSafeStock/20).toFixed(1)} <span className="text-sm">TONS</span></p>
                       <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">({totalSafeStock.toLocaleString()} Bags)</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       {(['Regular', 'OPC', 'SRC', 'Supreme'] as CementBrand[]).map(brand => (
                         <div key={brand} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col justify-center">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{brand}</p>
                            <p className="text-xl font-black text-slate-900">{toTons(availableBags[brand])} T</p>
                         </div>
                       ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedInsight.data.map((truck: Truck) => (
                      <div key={truck.id} className="p-5 bg-slate-50 border border-slate-100 rounded-3xl flex flex-col group hover:bg-white hover:border-blue-200 transition-all gap-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm border border-slate-100">🚛</div>
                             <div>
                                <p className="font-black text-slate-900 uppercase">{truck.number}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">{truck.driverName || 'Driver N/A'}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-lg font-black text-slate-900">{toTons(truck.bags)} <span className="text-[10px] font-bold text-slate-400">TONS</span></p>
                          </div>
                        </div>
                        {truck.customerNames.length > 0 && (
                          <div className="p-4 bg-white/60 rounded-2xl border border-slate-100 space-y-2">
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Active Orders Carrying</p>
                             {truck.customerNames.map((cName, cIdx) => (
                               <div key={cIdx} className="flex justify-between items-center text-[10px]">
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                       <span className="font-bold text-slate-700">{cName}</span>
                                       <span className="text-[7px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-600 font-black uppercase">{truck.brands[cIdx]}</span>
                                    </div>
                                    <span className="text-[8px] text-slate-400 uppercase">{truck.destinations[cIdx]}</span>
                                  </div>
                                  <span className="font-black text-blue-600">{Math.max(0, truck.bagsPerBooking?.[cIdx] || 0)} Bags</span>
                               </div>
                             ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="pt-6 grid grid-cols-2 gap-4">
                <button onClick={() => setActiveInsight(null)} className="w-full py-4 bg-slate-100 text-slate-500 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-slate-200 transition-all">Close</button>
                <button onClick={() => { setActiveInsight(null); onNavigate(selectedInsight.view, (selectedInsight as any).tab); }} className={`w-full py-4 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl transition-all ${selectedInsight.color}`}>Manage Bay</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
