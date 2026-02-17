
import React, { useState, useMemo, useEffect } from 'react';
import { Truck, CementBrand, PaymentStatus } from '../types';

interface SpotSaleViewProps {
  truck: Truck | null;
  idleTrucks: Truck[];
  availableStock: Record<CementBrand, number>;
  onFinalize: (sourceTruckId: string, saleData: any) => void;
}

const SpotSaleView: React.FC<SpotSaleViewProps> = ({ truck, idleTrucks, availableStock, onFinalize }) => {
  const [deliveryMethod, setDeliveryMethod] = useState<'SELF' | 'OTHER'>('SELF');
  const [isNewTruck, setIsNewTruck] = useState(false);
  const [targetTruckId, setTargetTruckId] = useState('');
  
  // Sale details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<CementBrand | null>(null);
  const [qty, setQty] = useState(0);
  const [rate, setRate] = useState(1350);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Online' | 'COD'>('Cash');
  
  // Fulfillment top-up logic
  const [stockAddons, setStockAddons] = useState<Partial<Record<CementBrand, number>>>({});
  const [partialOverride, setPartialOverride] = useState(false);
  
  // New Truck details
  const [newTruckNo, setNewTruckNo] = useState('');

  if (!truck) return null;

  const truckPayload = useMemo(() => {
    const map: Record<string, number> = { 'Regular': 0, 'OPC': 0, 'SRC': 0, 'Supreme': 0 };
    truck.brands.forEach((b, i) => {
      map[b] = (map[b] || 0) + (truck.bagsPerBooking[i] || 0);
    });
    return map;
  }, [truck]);

  const maxFromPayload = selectedBrand ? truckPayload[selectedBrand] : 0;
  
  // Logic: "Unassigned Payload" is physical bags on board that AREN'T yet part of the sale qty
  const unassignedPhysicalBags = Math.max(0, truck.bags - qty);

  // Total bags after sale processing (Physical on board + Stock additions)
  const totalStockAddons = Object.values(stockAddons).reduce((a, b) => a + (b || 0), 0);
  const finalGrossLoad = truck.bags + totalStockAddons;
  const isTruckPhysicallyFull = finalGrossLoad >= truck.capacity;

  const canFinalize = customerName.trim() && 
                      selectedBrand && 
                      qty > 0 && 
                      (deliveryMethod === 'SELF' 
                        ? (unassignedPhysicalBags === 0 && (isTruckPhysicallyFull || partialOverride)) 
                        : (isNewTruck ? newTruckNo.trim() : targetTruckId));

  const handleFinalizeAction = () => {
    const saleData = {
      customerName,
      customerPhone,
      deliveryAddress,
      brand: selectedBrand,
      qty,
      rate,
      paymentMode,
      deliveryMethod,
      targetTruckId,
      targetTruckNo: newTruckNo,
      isNewTruck,
      stockAddons
    };
    onFinalize(truck.id, saleData);
  };

  const updateStockAddon = (br: CementBrand, val: number) => {
    const currentTotalOther = Object.entries(stockAddons)
      .filter(([b]) => b !== br)
      .reduce((a, [_, q]) => a + (q || 0), 0);
    
    const maxAllowed = Math.min(availableStock[br], truck.capacity - truck.bags - currentTotalOther);
    setStockAddons({ ...stockAddons, [br]: Math.max(0, Math.min(val, maxAllowed)) });
  };

  const handleAssignAllPayload = () => {
    if (selectedBrand) {
      setQty(truckPayload[selectedBrand]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-8 duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase italic">Spot Sale Gateway</h1>
          <p className="text-slate-500 font-medium italic">Protocol Enforcement: Fleet Capacity Utilization</p>
        </div>
        <div className="bg-slate-950 px-8 py-4 rounded-3xl text-white shadow-xl flex items-center gap-6 border border-slate-800">
           <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Platform Number</p>
              <p className="font-black text-lg text-blue-400">{truck.number}</p>
           </div>
           <div className="w-px h-8 bg-white/10"></div>
           <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Current Gross Load</p>
              <p className={`font-black text-lg ${isTruckPhysicallyFull ? 'text-green-400' : 'text-orange-400'}`}>{finalGrossLoad} / {truck.capacity}</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Sale Parameters */}
        <section className="lg:col-span-7 space-y-8">
           <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-10">
              <div className="space-y-6">
                 <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                   <span className="w-8 h-0.5 bg-blue-600 rounded-full"></span>
                   1. Buyer Identity
                 </h2>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-2">Full Name / Business</label>
                       <input 
                         type="text" 
                         value={customerName}
                         onChange={e => setCustomerName(e.target.value)}
                         className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold outline-none focus:border-blue-500 shadow-sm" 
                         placeholder="Buyer Entity"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-2">Contact Mobile</label>
                       <input 
                         type="text"
                         value={customerPhone}
                         onChange={e => setCustomerPhone(e.target.value)}
                         className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold outline-none focus:border-blue-500 shadow-sm" 
                         placeholder="03xx-xxxxxxx"
                       />
                    </div>
                    <div className="col-span-2 space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-2">Drop-site Address</label>
                       <textarea 
                         rows={2}
                         value={deliveryAddress}
                         onChange={e => setDeliveryAddress(e.target.value)}
                         className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold outline-none focus:border-blue-500 shadow-sm" 
                         placeholder="Location for dispatch..."
                       />
                    </div>
                 </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-slate-50">
                 <div className="flex justify-between items-center">
                    <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-8 h-0.5 bg-blue-600 rounded-full"></span>
                      2. Payload Assignment
                    </h2>
                    {unassignedPhysicalBags > 0 && selectedBrand && (
                       <button 
                         onClick={handleAssignAllPayload}
                         className="text-[9px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-600 hover:text-white transition-all animate-pulse"
                       >
                         Assign All {truckPayload[selectedBrand]} Bags to Sale
                       </button>
                    )}
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Select Brand from Truck</label>
                       <div className="grid grid-cols-2 gap-2">
                          {Object.entries(truckPayload).map(([br, stock]) => (
                            <button
                              key={br}
                              onClick={() => { setSelectedBrand(br as CementBrand); setQty(Math.min(qty, stock)); }}
                              className={`py-3 rounded-xl font-black text-[9px] uppercase border-2 transition-all ${selectedBrand === br ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-400 hover:border-blue-200'}`}
                            >
                              {br} ({stock})
                            </button>
                          ))}
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Spot Rate (PKR)</label>
                       <input 
                         type="number"
                         value={rate}
                         onChange={e => setRate(Number(e.target.value))}
                         className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-xl text-blue-600 text-center shadow-inner"
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block text-center">Assign Quantity to Customer</label>
                    <div className="relative">
                       <input 
                         type="number"
                         value={qty || ''}
                         onChange={e => setQty(Math.min(maxFromPayload, Number(e.target.value)))}
                         className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-2xl font-black text-6xl text-center outline-none focus:border-blue-500 transition-all text-blue-700 shadow-sm"
                         placeholder="0"
                       />
                       <div className="flex justify-between items-center mt-3">
                          <p className="text-[9px] font-bold text-slate-400 uppercase italic">On-Board Supply: {maxFromPayload} Bags</p>
                          <p className={`text-[9px] font-black uppercase ${unassignedPhysicalBags === 0 ? 'text-green-500' : 'text-orange-500'}`}>
                             {unassignedPhysicalBags === 0 ? 'All Payload Mapped ✓' : `${unassignedPhysicalBags} Bags Unassigned on Board`}
                          </p>
                       </div>
                    </div>
                 </div>
              </div>

              {deliveryMethod === 'SELF' && !isTruckPhysicallyFull && (
                 <div className="space-y-6 pt-6 border-t border-slate-50 animate-in slide-in-from-top-4">
                    <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-8 h-0.5 bg-orange-600 rounded-full"></span>
                      3. Fulfill Capacity (Floor Top-up)
                    </h2>
                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl">
                       <p className="text-[10px] text-orange-800 font-bold uppercase leading-relaxed">
                          Authorization requires {truck.capacity} bags. Add {truck.capacity - finalGrossLoad} more bags from warehouse stock to complete the load.
                       </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       {(['Regular', 'OPC', 'SRC', 'Supreme'] as CementBrand[]).map(br => (
                          <div key={br} className="space-y-1">
                             <div className="flex justify-between items-center px-1">
                                <label className="text-[8px] font-black text-slate-400 uppercase">{br}</label>
                                <span className="text-[7px] font-bold text-blue-400">WH Stock: {availableStock[br]}</span>
                             </div>
                             <input 
                                type="number" 
                                value={stockAddons[br] || ''}
                                onChange={e => updateStockAddon(br, Number(e.target.value))}
                                className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl font-bold text-sm outline-none focus:border-orange-500 shadow-inner"
                                placeholder="Add Bags..."
                             />
                          </div>
                       ))}
                    </div>
                 </div>
              )}
           </div>
        </section>

        {/* Right: Logistics & Authorization */}
        <section className="lg:col-span-5 space-y-8">
           <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl flex flex-col justify-between h-full border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full pointer-events-none"></div>
              
              <div className="space-y-8 relative z-10">
                 <div className="space-y-4">
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/10 pb-4">Logistics Fulfillment</h2>
                    <div className="flex bg-white/5 p-1.5 rounded-2xl">
                       <button 
                         onClick={() => setDeliveryMethod('SELF')}
                         className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${deliveryMethod === 'SELF' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}
                       >
                         Self-Delivery
                       </button>
                       <button 
                         onClick={() => setDeliveryMethod('OTHER')}
                         className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${deliveryMethod === 'OTHER' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400'}`}
                       >
                         Buyer Truck
                       </button>
                    </div>

                    {deliveryMethod === 'SELF' ? (
                       <div className="space-y-4">
                          <div className="p-5 bg-blue-600/10 border border-blue-600/20 rounded-2xl animate-in slide-in-from-top-2">
                             <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Outbound Payload Metrics</p>
                             <div className="space-y-2">
                                <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                                   <span>{finalGrossLoad} / {truck.capacity} Bags</span>
                                   <span>{((finalGrossLoad / truck.capacity) * 100).toFixed(0)}%</span>
                                </div>
                                <div className="h-4 bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
                                   <div 
                                      className={`h-full rounded-full transition-all duration-1000 ${isTruckPhysicallyFull ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.3)]'}`} 
                                      style={{ width: `${(finalGrossLoad / truck.capacity) * 100}%` }}
                                   ></div>
                                </div>
                             </div>
                          </div>

                          {unassignedPhysicalBags > 0 && (
                             <div className="p-5 bg-red-600/10 border border-red-600/20 rounded-2xl space-y-2 animate-in shake">
                                <p className="text-[9px] font-black text-red-400 uppercase tracking-widest">Protocol Blocked</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed">
                                   You cannot authorize dispatch with {unassignedPhysicalBags} bags of 'loose' payload on board. Assign them to the sale or unload them first.
                                </p>
                             </div>
                          )}

                          {unassignedPhysicalBags === 0 && !isTruckPhysicallyFull && (
                             <div className="p-5 bg-orange-600/10 border border-orange-600/20 rounded-2xl space-y-4">
                                <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest">Utilization Warning</p>
                                <p className="text-[10px] text-slate-400 leading-relaxed font-bold uppercase">This unit should ideally carry {truck.capacity} bags. Authorization requires capacity override for partial loads.</p>
                                <button 
                                   onClick={() => setPartialOverride(!partialOverride)}
                                   className={`w-full py-3 rounded-xl text-[8px] font-black uppercase tracking-[0.2em] transition-all ${partialOverride ? 'bg-orange-600 text-white shadow-xl' : 'bg-white/5 text-slate-400 border border-white/10'}`}
                                >
                                  {partialOverride ? 'OVERRIDE ACTIVE' : 'AUTHORIZE PARTIAL LOAD'}
                                </button>
                             </div>
                          )}
                       </div>
                    ) : (
                       <div className="space-y-4 animate-in slide-in-from-bottom-2">
                          <div className="flex gap-2">
                             <button 
                               onClick={() => setIsNewTruck(false)}
                               className={`flex-1 py-2 rounded-lg font-black text-[8px] uppercase tracking-widest border ${!isNewTruck ? 'bg-white text-slate-900' : 'bg-white/5 text-slate-500 border-white/10'}`}
                             >
                               Assign Idle Fleet
                             </button>
                             <button 
                               onClick={() => setIsNewTruck(true)}
                               className={`flex-1 py-2 rounded-lg font-black text-[8px] uppercase tracking-widest border ${isNewTruck ? 'bg-white text-slate-900' : 'bg-white/5 text-slate-500 border-white/10'}`}
                             >
                               Buyer Transport
                             </button>
                          </div>

                          {isNewTruck ? (
                             <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">External Vehicle ID</label>
                                <input 
                                  type="text"
                                  value={newTruckNo}
                                  onChange={e => setNewTruckNo(e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 p-4 rounded-xl font-black uppercase outline-none focus:border-orange-500 shadow-inner"
                                  placeholder="LEA-0000"
                                />
                             </div>
                          ) : (
                             <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Select Target Unit</label>
                                <select 
                                  value={targetTruckId}
                                  onChange={e => setTargetTruckId(e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 p-4 rounded-xl font-black outline-none focus:border-orange-500 shadow-inner"
                                >
                                   <option value="" className="text-slate-900">Choose Fleet...</option>
                                   {idleTrucks.map(t => <option key={t.id} value={t.id} className="text-slate-900">{t.number} (Empty)</option>)}
                                </select>
                             </div>
                          )}
                       </div>
                    )}
                 </div>

                 <div className="space-y-4">
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/10 pb-4">Transaction Summary</h2>
                    <div className="flex justify-between items-end">
                       <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Total Sale Value</p>
                          <p className="text-3xl font-black text-blue-400 tracking-tighter tabular-nums">PKR {(qty * rate).toLocaleString()}</p>
                          <p className="text-[8px] text-slate-600 font-bold uppercase mt-1 italic">{(qty + totalStockAddons)} Bags total to site</p>
                       </div>
                       <div className="flex bg-white/5 p-1 rounded-xl gap-1">
                          {['Cash', 'Online', 'COD'].map(m => (
                            <button
                              key={m}
                              onClick={() => setPaymentMode(m as any)}
                              className={`px-3 py-1.5 rounded-lg font-black text-[8px] uppercase transition-all ${paymentMode === m ? 'bg-green-600 text-white shadow-md' : 'text-slate-500'}`}
                            >
                              {m}
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              <div className="pt-10 relative z-10">
                 <button 
                   onClick={handleFinalizeAction}
                   disabled={!canFinalize}
                   className={`w-full py-6 rounded-[2rem] font-black text-xl uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 ${!canFinalize ? 'bg-slate-800 text-slate-700 cursor-not-allowed border border-white/5' : 'bg-green-600 hover:bg-green-700 shadow-green-500/40'}`}
                 >
                   {unassignedPhysicalBags > 0 ? 'MAP LOOSE PAYLOAD' : !isTruckPhysicallyFull && !partialOverride ? 'FULFILL CAPACITY' : 'AUTHORIZE DISPATCH'}
                 </button>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

export default SpotSaleView;
