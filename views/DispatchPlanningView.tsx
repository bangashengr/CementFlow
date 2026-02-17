
import React, { useState, useMemo, useEffect } from 'react';
import { CompanyBooking, Truck, CementBrand } from '../types';

interface TruckLoad {
  truckId: string;
  truckNumber: string;
  capacity: number;
  segments: {
    bookingId: string;
    brand: CementBrand;
    bags: number;
  }[];
}

interface DispatchPlanningViewProps {
  currentBookingId: string | null;
  allCompanyBookings: CompanyBooking[];
  idleTrucks: Truck[];
  onFinalizeBatch: (fleetAssignments: { truckId: string, segments: { bookingId: string, brand: CementBrand, bags: number }[] }[]) => void;
}

const DispatchPlanningView: React.FC<DispatchPlanningViewProps> = ({ 
  allCompanyBookings, 
  idleTrucks, 
  onFinalizeBatch 
}) => {
  // Sync fleet state with props but PRESERVE existing assignments
  const [fleetLoads, setFleetLoads] = useState<TruckLoad[]>([]);

  useEffect(() => {
    setFleetLoads(prev => {
      return idleTrucks.map(t => {
        // Look for existing local data for this truck to preserve what the user already typed
        const existing = prev.find(p => p.truckId === t.id);
        return { 
          truckId: t.id, 
          truckNumber: t.number, 
          capacity: t.capacity, 
          segments: existing ? existing.segments : [] 
        };
      });
    });
  }, [idleTrucks]);

  // Modal / Quick Assign state
  const [activeTruckId, setActiveTruckId] = useState<string | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [assignQty, setAssignQty] = useState<number>(0);

  // Derive current global quota pool based on fleetLoads in real-time
  const quotaPool = useMemo(() => {
    const pool = allCompanyBookings.map(b => ({ ...b }));
    fleetLoads.forEach(truck => {
      truck.segments.forEach(seg => {
        const booking = pool.find(pb => pb.id === seg.bookingId);
        if (booking) booking.assignedBags += seg.bags;
      });
    });
    return pool;
  }, [allCompanyBookings, fleetLoads]);

  const activeQuotas = quotaPool.filter(b => (b.bags - b.assignedBags) > 0);

  const currentActiveTruck = useMemo(() => 
    fleetLoads.find(f => f.truckId === activeTruckId), 
  [activeTruckId, fleetLoads]);

  const handleAddLoad = (truckId: string) => {
    setActiveTruckId(truckId);
    setSelectedBookingId('');
    setAssignQty(0);
  };

  const handleSelectQuota = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    const b = quotaPool.find(pb => pb.id === bookingId);
    const t = currentActiveTruck;
    
    if (b && t) {
      const truckCurrentLoad = t.segments.reduce((acc, s) => acc + s.bags, 0);
      const truckGap = t.capacity - truckCurrentLoad;
      const quotaGap = b.bags - b.assignedBags;
      // Auto-suggest the maximum possible fit
      setAssignQty(Math.max(0, Math.min(truckGap, quotaGap)));
    } else {
      setAssignQty(0);
    }
  };

  const fillMax = () => {
    const b = quotaPool.find(pb => pb.id === selectedBookingId);
    const t = currentActiveTruck;
    if (b && t) {
      const truckCurrentLoad = t.segments.reduce((acc, s) => acc + s.bags, 0);
      const truckGap = t.capacity - truckCurrentLoad;
      const quotaGap = b.bags - b.assignedBags;
      setAssignQty(Math.max(0, Math.min(truckGap, quotaGap)));
    }
  };

  const confirmAssignment = () => {
    if (!activeTruckId || !selectedBookingId || assignQty <= 0) return;

    setFleetLoads(prev => prev.map(t => {
      if (t.truckId === activeTruckId) {
        const booking = allCompanyBookings.find(b => b.id === selectedBookingId);
        if (!booking) return t;

        const existingSegIdx = t.segments.findIndex(s => s.bookingId === selectedBookingId);
        if (existingSegIdx !== -1) {
            const updatedSegments = [...t.segments];
            updatedSegments[existingSegIdx].bags += assignQty;
            return { ...t, segments: updatedSegments };
        }
        return {
          ...t,
          segments: [...t.segments, { bookingId: selectedBookingId, brand: booking.brand, bags: assignQty }]
        };
      }
      return t;
    }));
    setActiveTruckId(null);
    setSelectedBookingId('');
    setAssignQty(0);
  };

  const removeSegment = (truckId: string, bookingId: string) => {
    setFleetLoads(prev => prev.map(t => {
      if (t.truckId === truckId) {
        return { ...t, segments: t.segments.filter(s => s.bookingId !== bookingId) };
      }
      return t;
    }));
  };

  const totalBagsAssigned = fleetLoads.reduce((acc, t) => acc + t.segments.reduce((sAcc, s) => sAcc + s.bags, 0), 0);
  const totalFleetCapacity = fleetLoads.reduce((acc, t) => acc + t.capacity, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase tracking-tighter italic underline decoration-blue-500 decoration-8 underline-offset-8">Fleet Dispatch Hub</h1>
          <p className="text-slate-500 font-medium tracking-wide italic mt-4">Load Optimization: Parallel Multi-Vehicle Fulfillment</p>
        </div>
        <div className="flex gap-4">
           <div className="bg-slate-950 px-8 py-5 rounded-3xl text-white shadow-2xl border border-slate-800 flex flex-col items-center justify-center">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Workspace Load Sum</p>
              <p className="text-3xl font-black text-blue-500">{totalBagsAssigned.toLocaleString()} <span className="text-xs text-slate-600">/ {totalFleetCapacity.toLocaleString()}</span></p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar: Available Pool */}
        <aside className="lg:col-span-3 space-y-6">
           <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3">
             <span className="w-8 h-1 bg-blue-600 rounded-full"></span>
             Quota Supply Pool
           </h2>
           <div className="space-y-3">
              {activeQuotas.map(q => {
                 const remaining = q.bags - q.assignedBags;
                 return (
                   <div key={q.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm group hover:border-blue-500 transition-all cursor-default">
                      <div className="flex justify-between items-start mb-2">
                         <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-widest">{q.brand}</span>
                         <span className="text-[9px] font-bold text-slate-300 uppercase">Ref: {q.id}</span>
                      </div>
                      <p className="font-black text-2xl text-slate-900 tracking-tighter">{remaining.toLocaleString()}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Stock Available</p>
                   </div>
                 );
              })}
              {activeQuotas.length === 0 && (
                <div className="p-8 text-center bg-slate-100 rounded-3xl opacity-50 border-2 border-dashed border-slate-200">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic leading-relaxed">System Exhausted: No active factory quotas available</p>
                </div>
              )}
           </div>
        </aside>

        {/* Fleet Grid */}
        <main className="lg:col-span-9 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
             {fleetLoads.map(truck => {
                const currentLoad = truck.segments.reduce((acc, s) => acc + s.bags, 0);
                const isFull = currentLoad >= truck.capacity;
                const percent = (currentLoad / truck.capacity) * 100;

                return (
                  <div 
                    key={truck.truckId} 
                    onClick={() => !isFull && handleAddLoad(truck.truckId)}
                    className={`bg-white rounded-[2.5rem] border-2 transition-all overflow-hidden flex flex-col cursor-pointer hover:-translate-y-1 ${isFull ? 'border-green-500 shadow-green-100 shadow-xl' : activeTruckId === truck.truckId ? 'border-blue-600 shadow-2xl scale-[1.02]' : 'border-slate-100 shadow-xl shadow-slate-200/50 hover:border-blue-300'}`}
                  >
                     <div className={`p-6 ${isFull ? 'bg-green-500' : 'bg-slate-950'} text-white flex justify-between items-center transition-colors`}>
                        <div>
                           <p className={`text-[9px] font-black uppercase tracking-widest ${isFull ? 'text-green-200' : 'text-slate-500'}`}>Platform Unit</p>
                           <h3 className="text-xl font-black tracking-tight">{truck.truckNumber}</h3>
                        </div>
                        <div className="text-right">
                           <p className="text-2xl font-black tracking-tighter">{currentLoad} <span className="text-[10px] text-white/50">/ {truck.capacity}</span></p>
                        </div>
                     </div>

                     <div className="p-6 flex-1 space-y-6">
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                           <div className={`h-full transition-all duration-700 ${isFull ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-blue-600'}`} style={{ width: `${percent}%` }}></div>
                        </div>

                        <div className="space-y-2 min-h-[140px] max-h-[200px] overflow-y-auto custom-scrollbar pr-1">
                           {truck.segments.map((seg, sIdx) => (
                             <div key={sIdx} className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex justify-between items-center group animate-in slide-in-from-left-2">
                                <div>
                                   <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{seg.brand}</p>
                                   <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Quota: {seg.bookingId}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                   <p className="font-black text-sm text-blue-600">{seg.bags}</p>
                                   <button 
                                      onClick={(e) => { e.stopPropagation(); removeSegment(truck.truckId, seg.bookingId); }} 
                                      className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                   >✕</button>
                                </div>
                             </div>
                           ))}
                           {truck.segments.length === 0 && (
                             <div className="flex flex-col items-center justify-center h-full opacity-20 py-8">
                                <p className="text-4xl">🏗️</p>
                                <p className="text-[9px] font-black uppercase tracking-widest mt-2">Ready to Load</p>
                             </div>
                           )}
                        </div>

                        <button 
                           disabled={isFull}
                           className={`w-full py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all ${isFull ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-slate-900 text-white hover:bg-blue-600 shadow-lg'}`}
                        >
                           {isFull ? 'OPTIMIZATION COMPLETE' : '+ Add Quota Load'}
                        </button>
                     </div>
                  </div>
                );
             })}
             {fleetLoads.length === 0 && (
               <div className="col-span-full py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200 opacity-50">
                  <p className="text-5xl mb-4">🚛</p>
                  <p className="font-black uppercase tracking-widest text-slate-900">Fleet Unavailable</p>
                  <p className="text-xs text-slate-500 font-medium italic mt-2">No trucks are currently in "Idle" status</p>
               </div>
             )}
          </div>

          <div className="pt-10 flex justify-center">
             <button 
                onClick={() => onFinalizeBatch(fleetLoads.filter(f => f.segments.length > 0))}
                disabled={totalBagsAssigned === 0}
                className={`px-16 py-8 rounded-[3rem] font-black text-2xl uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95 flex items-center gap-6 ${totalBagsAssigned === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/40'}`}
             >
                <span className="animate-bounce">🚀</span> AUTHORIZE BATCH LIFTING
             </button>
          </div>
        </main>
      </div>

      {/* Resource Assignment Modal */}
      {activeTruckId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
           <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 border border-slate-200">
              <div className="p-12 space-y-8">
                 <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Load Assignment</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Platform: {currentActiveTruck?.truckNumber}</p>
                    </div>
                    {currentActiveTruck && (
                       <div className="text-right">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Capacity Left</p>
                          <p className="text-2xl font-black text-blue-600">
                            {currentActiveTruck.capacity - currentActiveTruck.segments.reduce((acc, s) => acc + s.bags, 0)}
                          </p>
                       </div>
                    )}
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">1. Select Quota Source</label>
                       <select 
                         value={selectedBookingId}
                         onChange={e => handleSelectQuota(e.target.value)}
                         className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl font-black text-slate-800 outline-none focus:border-blue-500 shadow-inner appearance-none"
                       >
                          <option value="">Choose Pool...</option>
                          {activeQuotas.map(q => (
                             <option key={q.id} value={q.id}>{q.brand} (#{q.id}) — {q.bags - q.assignedBags} Available</option>
                          ))}
                       </select>
                    </div>

                    {selectedBookingId && (
                       <div className="space-y-4 animate-in slide-in-from-top-2">
                          <div className="flex justify-between items-center px-1">
                             <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">2. Set Bag Quantity</label>
                             <button 
                                onClick={fillMax}
                                className="text-[9px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-600 hover:text-white transition-all"
                             >
                                Auto-Fill Max
                             </button>
                          </div>
                          <div className="relative">
                            <input 
                               type="number"
                               value={assignQty || ''}
                               onChange={e => {
                                  const val = Number(e.target.value);
                                  const b = quotaPool.find(pb => pb.id === selectedBookingId);
                                  const t = currentActiveTruck;
                                  if (!b || !t) return;
                                  const truckCurrentLoad = t.segments.reduce((acc, s) => acc + s.bags, 0);
                                  const truckGap = t.capacity - truckCurrentLoad;
                                  const quotaGap = b.bags - b.assignedBags;
                                  setAssignQty(Math.max(0, Math.min(val, truckGap, quotaGap)));
                               }}
                               className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl font-black text-6xl text-blue-600 outline-none text-center focus:border-blue-500 transition-all"
                               placeholder="0"
                            />
                            <p className="text-center text-[10px] font-black text-slate-400 uppercase mt-4 italic tracking-widest">
                               Valid Load Plan: {assignQty} Bags
                            </p>
                          </div>
                       </div>
                    )}
                 </div>

                 <div className="flex gap-4 pt-6">
                    <button 
                       onClick={confirmAssignment}
                       disabled={!selectedBookingId || assignQty <= 0}
                       className={`flex-1 py-6 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-95 ${!selectedBookingId || assignQty <= 0 ? 'bg-slate-100 text-slate-300' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                    >
                       Add to Load Plan
                    </button>
                    <button onClick={() => { setActiveTruckId(null); setSelectedBookingId(''); setAssignQty(0); }} className="px-10 py-6 bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest rounded-[2rem] hover:bg-slate-200 transition-colors">Cancel</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DispatchPlanningView;
