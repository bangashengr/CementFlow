
import React, { useState, useMemo, useEffect } from 'react';
import { Truck, CustomerBooking, CementBrand } from '../types';

interface OrderAssignment {
  bookingId: string;
  name: string;
  address: string;
  brand: CementBrand;
  bags: number;
  fromStock: boolean;
}

interface DirectDeliveryViewProps {
  truck: Truck | null;
  bookings: CustomerBooking[];
  availableStock: Record<CementBrand, number>;
  onConfirm: (tId: string, assignments: { bookingId: string, qty: number, fromStock: boolean, brand: CementBrand }[]) => void;
}

const DirectDeliveryView: React.FC<DirectDeliveryViewProps> = ({ truck, bookings, availableStock, onConfirm }) => {
  const [sourceType, setSourceType] = useState<'PAYLOAD' | 'STOCK'>('PAYLOAD');
  const [assignments, setAssignments] = useState<OrderAssignment[]>([]);
  const [tempBookingId, setTempBookingId] = useState('');
  const [tempQty, setTempQty] = useState(0);
  const [partialOverride, setPartialOverride] = useState(false);

  if (!truck) return null;

  // Calculate session-aware states
  const sessionPayload = useMemo(() => {
    const payload: Record<string, number> = {};
    truck.brands.forEach((b, i) => {
      payload[b] = (payload[b] || 0) + (truck.bagsPerBooking[i] || 0);
    });
    assignments.filter(a => !a.fromStock).forEach(a => {
      payload[a.brand] = Math.max(0, payload[a.brand] - a.bags);
    });
    return payload;
  }, [truck, assignments]);

  const sessionStock = useMemo(() => {
    const stock = { ...availableStock };
    assignments.filter(a => a.fromStock).forEach(a => {
      stock[a.brand] = Math.max(0, stock[a.brand] - a.bags);
    });
    return stock;
  }, [availableStock, assignments]);

  const totalAssigned = assignments.reduce((acc, a) => acc + a.bags, 0);
  const bagsOnTruckOriginally = truck.bags;
  const bagsAddedFromStock = assignments.filter(a => a.fromStock).reduce((acc, a) => acc + a.bags, 0);
  const grossLoad = bagsOnTruckOriginally + bagsAddedFromStock;
  
  const unmappedPhysicalBags = Object.values(sessionPayload).reduce((a, b) => a + b, 0);
  const remainingTruckSpace = truck.capacity - grossLoad;
  const isFull = grossLoad >= truck.capacity;

  // Logic to determine which orders to show in dropdown
  const availableBookings = bookings.filter(b => {
     const alreadyInManifest = assignments.some(a => a.bookingId === b.id);
     const needsBags = (b.bagsRequired - b.assignedBags) > 0;
     
     if (sourceType === 'PAYLOAD') {
        return !alreadyInManifest && needsBags && (sessionPayload[b.brand] || 0) > 0;
     } else {
        return !alreadyInManifest && needsBags && (sessionStock[b.brand] || 0) > 0 && remainingTruckSpace > 0;
     }
  });

  const selectedBooking = bookings.find(b => b.id === tempBookingId);

  useEffect(() => {
    if (selectedBooking) {
      const orderGap = selectedBooking.bagsRequired - selectedBooking.assignedBags;
      if (sourceType === 'PAYLOAD') {
        setTempQty(Math.min(orderGap, sessionPayload[selectedBooking.brand] || 0));
      } else {
        setTempQty(Math.min(orderGap, sessionStock[selectedBooking.brand] || 0, remainingTruckSpace));
      }
    } else {
      setTempQty(0);
    }
  }, [tempBookingId, selectedBooking, sourceType, sessionPayload, sessionStock, remainingTruckSpace]);

  const handleAddAssignment = () => {
    if (!selectedBooking || tempQty <= 0) return;
    
    setAssignments([...assignments, {
      bookingId: selectedBooking.id,
      name: selectedBooking.name,
      address: selectedBooking.address,
      brand: selectedBooking.brand,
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

  const handleFinalize = () => {
    if (assignments.length === 0 || unmappedPhysicalBags > 0 || (!isFull && !partialOverride)) return;
    onConfirm(truck.id, assignments.map(a => ({ 
        bookingId: a.bookingId, 
        qty: a.bags, 
        fromStock: a.fromStock,
        brand: a.brand 
    })));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-right-6 duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Fulfillment Mapping</h1>
          <p className="text-slate-500 font-medium">Platform: <span className="text-blue-600 font-bold">{truck.number}</span> ({truck.capacity} Cap)</p>
        </div>
        <div className="flex gap-4">
           <div className="bg-slate-900 px-6 py-4 rounded-3xl text-white shadow-xl flex flex-col items-center">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Gross Load</p>
              <p className="text-2xl font-black">{grossLoad} <span className="text-xs text-slate-500">/ {truck.capacity}</span></p>
           </div>
           <div className={`px-6 py-4 rounded-3xl shadow-xl flex flex-col items-center border transition-all ${unmappedPhysicalBags === 0 ? 'bg-green-600 border-green-500 text-white' : 'bg-orange-50 border-orange-200 text-orange-600'}`}>
              <p className="text-[9px] font-black uppercase tracking-widest opacity-70">Unmapped on Board</p>
              <p className="text-2xl font-black tracking-tighter">{unmappedPhysicalBags}</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Planning Area */}
        <section className="lg:col-span-7 space-y-8">
           <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-10">
              <div className="space-y-4">
                 <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">1. Fulfillment Source</h2>
                 <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                    <button 
                       onClick={() => setSourceType('PAYLOAD')}
                       className={`flex-1 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${sourceType === 'PAYLOAD' ? 'bg-white text-indigo-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                       Truck Payload ({bagsOnTruckOriginally} Bags)
                    </button>
                    <button 
                       onClick={() => setSourceType('STOCK')}
                       className={`flex-1 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${sourceType === 'STOCK' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                       Warehouse Stock ({remainingTruckSpace} Space)
                    </button>
                 </div>

                 <div className="grid grid-cols-2 gap-3">
                    {Object.entries(sourceType === 'PAYLOAD' ? sessionPayload : sessionStock).map(([brand, qty]) => (
                      <div key={brand} className={`p-5 rounded-2xl border-2 transition-all ${qty > 0 ? (sourceType === 'PAYLOAD' ? 'bg-indigo-50 border-indigo-100' : 'bg-blue-50 border-blue-100') : 'bg-slate-50 border-slate-50 opacity-40 grayscale'}`}>
                         <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${sourceType === 'PAYLOAD' ? 'text-indigo-600' : 'text-blue-600'}`}>{brand}</p>
                         <p className="text-2xl font-black text-slate-900">{qty.toLocaleString()} <span className="text-xs font-bold text-slate-400 uppercase">Available</span></p>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-slate-50">
                 <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2. Match to Demand</h2>
                 <div className="space-y-4 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Link Customer Order</label>
                       <select 
                         value={tempBookingId}
                         onChange={e => setTempBookingId(e.target.value)}
                         className="w-full bg-white border border-slate-200 p-4 rounded-xl font-bold outline-none focus:border-blue-500 shadow-sm"
                       >
                         <option value="">Choose order...</option>
                         {availableBookings.map(b => (
                           <option key={b.id} value={b.id}>
                             {b.name} — {b.brand} — Needs {b.bagsRequired - b.assignedBags}
                           </option>
                         ))}
                       </select>
                    </div>

                    {selectedBooking && (
                      <div className="space-y-4 animate-in slide-in-from-top-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quantity for this Stop</label>
                         <div className="relative">
                            <input 
                              type="number" 
                              value={tempQty || ''}
                              onChange={e => {
                                const val = Number(e.target.value);
                                const orderGap = selectedBooking.bagsRequired - selectedBooking.assignedBags;
                                const supplyLimit = sourceType === 'PAYLOAD' ? sessionPayload[selectedBooking.brand] : sessionStock[selectedBooking.brand];
                                const finalLimit = sourceType === 'STOCK' ? Math.min(orderGap, supplyLimit, remainingTruckSpace) : Math.min(orderGap, supplyLimit);
                                setTempQty(Math.max(0, Math.min(val, finalLimit)));
                              }}
                              className="w-full bg-white border border-slate-200 p-6 rounded-2xl font-black text-5xl outline-none text-center text-blue-600 shadow-sm"
                              placeholder="0"
                            />
                         </div>
                         <button 
                            onClick={handleAddAssignment}
                            className={`w-full py-5 mt-4 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl transition-all active:scale-95 ${tempQty <= 0 ? 'bg-slate-300' : 'bg-slate-950 hover:bg-blue-600'}`}
                          >
                            + Add to Sequencing Manifest
                          </button>
                      </div>
                    )}
                 </div>
              </div>
           </div>
        </section>

        {/* Right: Manifest Area */}
        <section className="lg:col-span-5 space-y-6">
           <div className="bg-slate-950 rounded-[3rem] p-10 text-white shadow-2xl flex flex-col border border-white/5 relative overflow-hidden min-h-[600px] h-fit sticky top-8">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full pointer-events-none"></div>
              
              <header className="flex justify-between items-center border-b border-white/10 pb-6 mb-8 relative z-10">
                 <div>
                    <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em]">Dispatch Sequence</h2>
                    <p className="text-[10px] font-bold text-blue-400 uppercase mt-1">Multi-Stop Orchestration</p>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Fullness</p>
                    <p className={`text-3xl font-black tracking-tighter ${isFull ? 'text-green-400' : 'text-white'}`}>
                      {((grossLoad / truck.capacity) * 100).toFixed(0)}%
                    </p>
                 </div>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto max-h-[450px] pr-2 custom-scrollbar relative z-10">
                 {assignments.map((a, idx) => (
                   <div key={idx} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center justify-between group animate-in slide-in-from-right-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                           <span className={`px-2 py-0.5 rounded-md text-[7px] font-black uppercase ${a.fromStock ? 'bg-blue-600 text-white' : 'bg-indigo-600 text-white'}`}>
                              {a.fromStock ? 'Stock' : 'Payload'}
                           </span>
                           <p className="font-black text-lg tracking-tight text-white uppercase truncate">{a.name}</p>
                        </div>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{a.brand} • {a.address}</p>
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
                      <div className="text-7xl mb-6">🛰️</div>
                      <p className="font-black text-xs uppercase tracking-[0.3em]">Manifest Vacant</p>
                   </div>
                 )}
              </div>

              <div className="pt-8 border-t border-white/5 space-y-6 mt-6 relative z-10">
                 {unmappedPhysicalBags > 0 && (
                    <div className="p-4 bg-red-600/10 border border-red-600/20 rounded-2xl">
                       <p className="text-[9px] font-black text-red-400 uppercase tracking-widest">Protocol Warning</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Authorize Dispatch requires mapping {unmappedPhysicalBags} more bags currently on board.</p>
                    </div>
                 )}

                 {!isFull && unmappedPhysicalBags === 0 && assignments.length > 0 && (
                    <div className="p-5 bg-orange-600/10 border border-orange-600/20 rounded-2xl space-y-3">
                       <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest">Utilization Alert</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase">Vehicle is at {grossLoad}/{truck.capacity} capacity. Full payload is recommended.</p>
                       <button 
                          onClick={() => setPartialOverride(!partialOverride)}
                          className={`w-full py-2.5 rounded-xl text-[8px] font-black uppercase tracking-[0.2em] transition-all ${partialOverride ? 'bg-orange-600 text-white shadow-xl' : 'bg-white/5 text-slate-400 border border-white/10'}`}
                       >
                         {partialOverride ? 'OVERRIDE ACTIVE' : 'AUTHORIZE PARTIAL LOAD'}
                       </button>
                    </div>
                 )}

                 <div className="flex justify-between items-end">
                    <div>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Final Outbound Payload</p>
                       <p className="text-2xl font-black text-slate-300 tracking-tighter">{grossLoad} <span className="text-xs">Bags</span></p>
                    </div>
                    <div className="text-right">
                       <button 
                          onClick={handleFinalize}
                          disabled={assignments.length === 0 || unmappedPhysicalBags > 0 || (!isFull && !partialOverride)}
                          className={`px-10 py-5 text-white font-black text-sm uppercase tracking-[0.2em] rounded-2xl shadow-2xl transition-all active:scale-95 ${assignments.length === 0 || unmappedPhysicalBags > 0 || (!isFull && !partialOverride) ? 'bg-slate-900 text-slate-700 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/40'}`}
                       >
                          AUTHORIZE DISPATCH
                       </button>
                    </div>
                 </div>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

export default DirectDeliveryView;
