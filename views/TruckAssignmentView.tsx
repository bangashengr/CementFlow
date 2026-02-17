
import React, { useState, useMemo, useEffect } from 'react';
import { CustomerBooking, Truck, CementBrand } from '../types';

interface SelectionAssignment {
  bookingId: string;
  bookingName: string;
  bookingAddress: string;
  brand: CementBrand;
  bags: number;
  fromStock: boolean;
}

interface TruckAssignmentViewProps {
  initialBooking: CustomerBooking | null;
  availableStock: Record<CementBrand, number>;
  loadedTrucks: Truck[];
  idleTrucks: Truck[];
  allOpenBookings: CustomerBooking[];
  onAssign: (truckId: string, assignments: SelectionAssignment[]) => void;
  onUnloadExcess: (truckId: string, brand: CementBrand, qty: number) => void;
}

const TruckAssignmentView: React.FC<TruckAssignmentViewProps> = ({ 
  initialBooking, 
  availableStock, 
  loadedTrucks, 
  idleTrucks,
  allOpenBookings,
  onAssign,
  onUnloadExcess
}) => {
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [assignments, setAssignments] = useState<SelectionAssignment[]>([]);
  const [tempBookingId, setTempBookingId] = useState(initialBooking?.id || '');
  const [tempQty, setTempQty] = useState(0);
  const [sourceType, setSourceType] = useState<'STOCK' | 'PAYLOAD'>('PAYLOAD');
  const [policyOverride, setPolicyOverride] = useState(false);

  const selectedTruck = useMemo(() => 
    [...idleTrucks, ...loadedTrucks].find(t => t.id === selectedTruckId),
  [selectedTruckId, idleTrucks, loadedTrucks]);

  const initialPayloadMap = useMemo(() => {
    const map: Record<string, number> = { 'Regular': 0, 'OPC': 0, 'SRC': 0, 'Supreme': 0 };
    if (selectedTruck) {
      selectedTruck.brands.forEach((b, i) => {
        map[b] = (map[b] || 0) + (selectedTruck.bagsPerBooking[i] || 0);
      });
    }
    return map;
  }, [selectedTruck]);

  const sessionPayloadMap = useMemo(() => {
    const map = { ...initialPayloadMap };
    assignments.filter(a => !a.fromStock).forEach(a => {
        map[a.brand] = Math.max(0, map[a.brand] - a.bags);
    });
    return map;
  }, [initialPayloadMap, assignments]);

  const totalStockAdded = assignments.filter(a => a.fromStock).reduce((acc, a) => acc + a.bags, 0);
  const currentGrossLoad = (selectedTruck?.bags || 0) + totalStockAdded;
  const unmappedPhysicalBags = Object.values(sessionPayloadMap).reduce((a, b) => a + b, 0);
  const remainingTruckGap = selectedTruck ? Math.max(0, selectedTruck.capacity - currentGrossLoad) : 0;
  const isTruckFull = selectedTruck && currentGrossLoad === selectedTruck.capacity;
  
  const canAuthorize = selectedTruck && 
                      assignments.length > 0 && 
                      unmappedPhysicalBags === 0 && 
                      (isTruckFull || policyOverride);

  const filteredBookings = useMemo(() => {
    return allOpenBookings.filter(b => {
       const sessionAssigned = assignments.filter(a => a.bookingId === b.id).reduce((acc, a) => acc + a.bags, 0);
       const remainingInOrder = b.bagsRequired - b.assignedBags - sessionAssigned;
       if (remainingInOrder <= 0) return false;

       if (sourceType === 'PAYLOAD') {
          return sessionPayloadMap[b.brand] > 0;
       } else {
          return availableStock[b.brand] > 0 && remainingTruckGap > 0;
       }
    });
  }, [allOpenBookings, sourceType, sessionPayloadMap, availableStock, remainingTruckGap, assignments]);

  useEffect(() => {
    setAssignments([]);
    setTempBookingId('');
    setTempQty(0);
    setPolicyOverride(false);
  }, [selectedTruckId]);

  const handleAddAssignment = () => {
    const booking = allOpenBookings.find(b => b.id === tempBookingId);
    if (!booking || tempQty <= 0) return;

    setAssignments([...assignments, {
      bookingId: booking.id,
      bookingName: booking.name,
      bookingAddress: booking.address,
      brand: booking.brand,
      bags: tempQty,
      fromStock: sourceType === 'STOCK'
    }]);
    setTempBookingId('');
    setTempQty(0);
  };

  const removeAssignment = (idx: number) => {
    const newArr = [...assignments];
    newArr.splice(idx, 1);
    setAssignments(newArr);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase tracking-tighter">Strategic Load Builder</h1>
          <p className="text-slate-500 font-medium tracking-wide">Optimization Gate: Precision Payload Sequencing</p>
        </div>
        
        {selectedTruck && (
          <div className="flex gap-4">
             <div className="bg-slate-900 px-6 py-4 rounded-3xl text-white shadow-xl flex flex-col items-center justify-center border border-slate-800 min-w-[140px]">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Gross Payload</p>
                <p className="text-2xl font-black">{currentGrossLoad} <span className="text-xs text-slate-500">/ {selectedTruck.capacity}</span></p>
             </div>
             <div className={`px-6 py-4 rounded-3xl shadow-xl flex flex-col items-center justify-center border transition-all min-w-[140px] ${unmappedPhysicalBags === 0 ? 'bg-green-600 border-green-500 text-white' : 'bg-orange-50 border-orange-200 text-orange-600'}`}>
                <p className="text-[9px] font-black uppercase tracking-widest opacity-70">Unmapped on Board</p>
                <p className="text-3xl font-black tracking-tighter">{unmappedPhysicalBags}</p>
             </div>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl space-y-10 h-fit">
          <div className="space-y-6">
            <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
               <span className="w-8 h-0.5 bg-blue-600 rounded-full"></span>
               1. Select Active Vehicle
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
               {[...idleTrucks, ...loadedTrucks].map(t => (
                 <button
                   key={t.id}
                   onClick={() => setSelectedTruckId(t.id)}
                   className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 group ${selectedTruckId === t.id ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md scale-105' : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'}`}
                 >
                   <span className="font-black text-xs uppercase tracking-tighter">{t.number}</span>
                   <div className="text-[9px] font-black uppercase flex flex-col items-center opacity-60">
                     <span>{t.bags} / {t.capacity} Bags</span>
                   </div>
                 </button>
               ))}
            </div>
          </div>

          {selectedTruck && (
            <div className="space-y-8 animate-in slide-in-from-top-4 duration-300">
              <div className="space-y-6">
                <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                  <span className="w-8 h-0.5 bg-indigo-600 rounded-full"></span>
                  2. Sequencing Action
                </h2>
                
                <div className="space-y-6 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <div className="flex bg-slate-200 p-1 rounded-2xl">
                    <button 
                      onClick={() => setSourceType('PAYLOAD')}
                      disabled={(selectedTruck.bags || 0) <= 0}
                      className={`flex-1 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${sourceType === 'PAYLOAD' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-300 cursor-not-allowed'}`}
                    >
                      Map Payload
                    </button>
                    <button 
                      onClick={() => setSourceType('STOCK')}
                      className={`flex-1 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${sourceType === 'STOCK' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Add from Stock
                    </button>
                  </div>

                  {sourceType === 'PAYLOAD' ? (
                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl space-y-3">
                       <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Unmapped Physical Payload</p>
                       <div className="space-y-2">
                          {Object.entries(sessionPayloadMap).filter(([_, qty]) => qty > 0).map(([brand, qty]) => (
                            <div key={brand} className="bg-white p-3 rounded-xl border border-indigo-100 flex justify-between items-center group">
                               <div>
                                 <span className="text-[10px] font-bold text-slate-700">{brand}</span>
                                 <p className="text-[12px] font-black text-indigo-600">{qty} Bags</p>
                               </div>
                               <button 
                                 onClick={() => onUnloadExcess(selectedTruck.id, brand as CementBrand, qty)}
                                 className="px-3 py-1.5 bg-red-50 text-red-600 text-[8px] font-black uppercase rounded-lg border border-red-100 hover:bg-red-600 hover:text-white transition-all"
                               >
                                 Return Excess to Stock
                               </button>
                            </div>
                          ))}
                       </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl space-y-3">
                       <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Warehouse Floor Inventory</p>
                       <div className="grid grid-cols-2 gap-2">
                          {Object.entries(availableStock).map(([brand, qty]) => (
                             <div key={brand} className="bg-white p-2 rounded-xl border border-blue-100 flex justify-between items-center text-[10px]">
                                <span className="font-bold text-slate-500">{brand}</span>
                                <span className="font-black text-blue-600">{qty.toLocaleString()}</span>
                             </div>
                          ))}
                       </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Link Customer Demand</label>
                      <select 
                        value={tempBookingId}
                        onChange={e => setTempBookingId(e.target.value)}
                        className="w-full bg-white border border-slate-200 p-4 rounded-2xl font-bold outline-none focus:border-blue-500 shadow-sm text-sm"
                      >
                        <option value="">Choose Order...</option>
                        {filteredBookings.map(b => (
                          <option key={b.id} value={b.id}>
                            {b.name} — {b.brand} (#{b.id}) - {b.bagsRequired - b.assignedBags} Left
                          </option>
                        ))}
                      </select>
                    </div>

                    {tempBookingId && (
                      <div className="space-y-2 animate-in fade-in">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quantity</label>
                        <input 
                          type="number"
                          value={tempQty || ''}
                          onChange={e => {
                              const val = Number(e.target.value);
                              const booking = allOpenBookings.find(ob => ob.id === tempBookingId);
                              if (!booking) return;
                              const orderGap = booking.bagsRequired - booking.assignedBags;
                              const limit = sourceType === 'PAYLOAD' 
                                ? Math.min(orderGap, sessionPayloadMap[booking.brand]) 
                                : Math.min(orderGap, remainingTruckGap, availableStock[booking.brand]);
                              setTempQty(Math.max(0, Math.min(val, limit)));
                          }}
                          className="w-full bg-white border border-slate-200 p-4 rounded-2xl font-black text-4xl outline-none text-center text-slate-900 shadow-sm"
                          placeholder="0"
                        />
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={handleAddAssignment}
                    disabled={!tempBookingId || tempQty <= 0}
                    className={`w-full py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl ${!tempBookingId || tempQty <= 0 ? 'bg-slate-200 text-slate-400' : 'bg-slate-950 text-white hover:bg-blue-600'}`}
                  >
                    + Add to Sequential Manifest
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="bg-slate-950 rounded-[3rem] p-10 text-white shadow-2xl flex flex-col border border-white/5 relative overflow-hidden h-fit sticky top-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full pointer-events-none"></div>
          
          <header className="flex justify-between items-center border-b border-white/10 pb-6 mb-8 relative z-10">
             <div>
                <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em]">Outbound Manifest</h2>
                {selectedTruck && <p className="text-[10px] font-bold text-blue-400 uppercase mt-1">Platform: {selectedTruck.number}</p>}
             </div>
             <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fullness</p>
                <p className={`text-3xl font-black tracking-tighter ${isTruckFull ? 'text-green-400' : 'text-white'}`}>
                  {selectedTruck ? ((currentGrossLoad / selectedTruck.capacity) * 100).toFixed(0) : 0}%
                </p>
             </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar relative z-10">
             {assignments.map((a, idx) => (
               <div key={idx} className={`bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center justify-between animate-in slide-in-from-right-4`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                       <span className={`px-2 py-0.5 rounded-md text-[7px] font-black uppercase tracking-widest ${a.fromStock ? 'bg-blue-600 text-white' : 'bg-indigo-600 text-white'}`}>
                         {a.fromStock ? 'Floor Add-on' : 'Truck Payload'}
                       </span>
                       <p className="font-black text-lg tracking-tight text-white uppercase truncate">{a.bookingName}</p>
                    </div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{a.brand} • {a.bookingAddress}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                       <p className="text-2xl font-black text-blue-400 tracking-tighter">{a.bags}</p>
                       <p className="text-[9px] font-black text-slate-600 uppercase">Bags</p>
                    </div>
                    <button onClick={() => removeAssignment(idx)} className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all text-xs">✕</button>
                  </div>
               </div>
             ))}

             {assignments.length === 0 && (
               <div className="h-full flex flex-col items-center justify-center text-center py-24 opacity-20">
                  <div className="text-7xl mb-6">🏗️</div>
                  <p className="font-black text-xs uppercase tracking-[0.3em]">Manifest Empty</p>
               </div>
             )}
          </div>

          {selectedTruck && (
            <div className="pt-8 border-t border-white/5 space-y-6 mt-6 relative z-10">
               <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                     <span>Fulfillment Volume</span>
                     <span className={isTruckFull ? 'text-green-400' : 'text-blue-400'}>{currentGrossLoad} / {selectedTruck.capacity} Bags</span>
                  </div>
                  <div className="h-5 bg-white/5 rounded-full overflow-hidden border border-white/10 p-1">
                     <div 
                      className={`h-full rounded-full transition-all duration-1000 ${isTruckFull ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]'}`} 
                      style={{ width: `${(currentGrossLoad / selectedTruck.capacity) * 100}%` }}
                     ></div>
                  </div>
               </div>

               {unmappedPhysicalBags > 0 && (
                  <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-[2rem] flex flex-col gap-3">
                     <div className="flex items-center gap-4">
                        <span className="text-2xl">⚠️</span>
                        <div>
                          <p className="text-[9px] font-black text-red-400 uppercase">Loose Payload: {unmappedPhysicalBags} Bags</p>
                          <p className="text-[8px] font-bold text-slate-500 uppercase mt-1">Map them or return them to stock to authorize dispatch.</p>
                        </div>
                     </div>
                     <div className="flex gap-2">
                        {Object.entries(sessionPayloadMap).filter(([_, q]) => q > 0).map(([br, q]) => (
                          <button 
                            key={br}
                            onClick={() => onUnloadExcess(selectedTruck.id, br as CementBrand, q)}
                            className="flex-1 py-2 bg-red-600 text-white font-black text-[8px] uppercase tracking-widest rounded-lg"
                          >
                            Return {q} {br}
                          </button>
                        ))}
                     </div>
                  </div>
               )}

               {!isTruckFull && unmappedPhysicalBags === 0 && (
                  <div className="p-5 bg-orange-500/10 border border-orange-500/20 rounded-[2rem] space-y-4">
                     <div className="flex items-start gap-4">
                        <span className="text-2xl">🚛</span>
                        <div>
                           <p className="text-[9px] font-black text-orange-400 uppercase">Under-Capacity Alert</p>
                           <p className="text-[8px] font-bold text-slate-500 uppercase mt-1">Recommended: load {remainingTruckGap} more bags from stock.</p>
                        </div>
                     </div>
                     <button 
                      onClick={() => setPolicyOverride(!policyOverride)}
                      className={`w-full py-3 rounded-2xl text-[8px] font-black uppercase tracking-[0.2em] transition-all ${policyOverride ? 'bg-orange-600 text-white shadow-xl' : 'bg-white/5 text-slate-400 border border-white/10'}`}
                     >
                       {policyOverride ? 'OVERRIDE ACTIVE' : 'AUTHORIZE PARTIAL LOAD'}
                     </button>
                  </div>
               )}

               <button 
                  onClick={() => onAssign(selectedTruckId, assignments)}
                  disabled={!canAuthorize}
                  className={`w-full py-7 text-white font-black text-xl uppercase tracking-[0.2em] rounded-[2.5rem] shadow-2xl transition-all active:scale-95 ${!canAuthorize ? 'bg-slate-900 text-slate-700 cursor-not-allowed border border-white/5' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/40'}`}
               >
                  {isTruckFull ? 'AUTHORIZE OUTBOUND' : policyOverride ? 'AUTHORIZE PARTIAL LOAD' : 'MAP OR CLEAR PAYLOAD'}
               </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default TruckAssignmentView;
