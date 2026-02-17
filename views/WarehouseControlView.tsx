
import React, { useState, useEffect } from 'react';
import { AppView, Truck, CustomerBooking, Customer, CementBrand } from '../types';

interface WarehouseControlViewProps {
  initialTab?: 'Demand' | 'Loaded' | 'Empty' | 'Monitor';
  trucks: Truck[];
  customers: Customer[];
  pendingBookings: CustomerBooking[];
  availableBags: Record<CementBrand, number>;
  onInstruct: (truck: Truck) => void;
  onFulfillBooking: (booking: CustomerBooking) => void;
  onUpdateBooking: (booking: CustomerBooking) => void;
  onNavigate: (view: AppView) => void;
}

const WarehouseControlView: React.FC<WarehouseControlViewProps> = ({ 
  initialTab,
  trucks, 
  customers,
  pendingBookings, 
  availableBags, 
  onInstruct, 
  onFulfillBooking,
  onUpdateBooking,
  onNavigate 
}) => {
  const [activeTab, setActiveTab] = useState<'Demand' | 'Loaded' | 'Empty' | 'Monitor'>(initialTab || 'Monitor');
  const [monitorSubTab, setMonitorSubTab] = useState<'Open' | 'Ongoing' | 'Completed'>('Open');
  const [selectedOrder, setSelectedOrder] = useState<CustomerBooking | null>(null);
  
  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  // Edit State
  const [editingOrder, setEditingOrder] = useState<CustomerBooking | null>(null);

  const totalSafeBags = Object.values(availableBags).reduce((acc, v) => acc + v, 0);

  const openBookings = pendingBookings.filter(b => b.status === 'Open' && b.assignedBags === 0);
  const ongoingBookings = pendingBookings.filter(b => b.status === 'Open' && b.assignedBags > 0);
  const completedBookings = pendingBookings.filter(b => b.status === 'Closed');

  const loadedTrucks = trucks.filter(t => t.status === 'Loaded' && t.bags > 0);
  const emptyTrucks = trucks.filter(t => t.status === 'Idle' || (t.status === 'Loaded' && t.bags === 0));

  const getAssignedTrucks = (bookingId: string) => {
    return trucks.filter(t => t.bookingIds.includes(bookingId));
  };

  const handleUpdateAction = () => {
    if (editingOrder) {
      onUpdateBooking(editingOrder);
      setEditingOrder(null);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase tracking-tighter italic">Distribution Control Tower</h1>
          <p className="text-slate-500 font-medium tracking-wide italic">Command Center: Payload Orchestration & Fulfillment Velocity</p>
        </div>
        <div className="flex gap-4">
           <div className="bg-white px-8 py-5 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-8">
              <div className="text-right border-r border-slate-100 pr-8">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Floor Inventory</p>
                 <p className="text-3xl font-black text-blue-600 tracking-tighter">{totalSafeBags.toLocaleString()} <span className="text-xs font-bold text-slate-400 uppercase">Bags</span></p>
              </div>
              <div className="text-right">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fleet at Bay</p>
                 <p className="text-3xl font-black text-slate-900 tracking-tighter">{loadedTrucks.length + emptyTrucks.length} <span className="text-xs font-bold text-slate-400 uppercase">Units</span></p>
              </div>
           </div>
        </div>
      </header>

      {/* Brand Breakdown Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         {(['Regular', 'OPC', 'SRC', 'Supreme'] as CementBrand[]).map(b => (
           <div key={b} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-blue-300 transition-all">
              <div>
                 <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{b}</p>
                 <p className="text-xl font-black text-slate-900">{availableBags[b].toLocaleString()}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-xs opacity-30 group-hover:opacity-100 transition-opacity">📦</div>
           </div>
         ))}
      </div>

      <div className="flex bg-slate-200 p-1.5 rounded-[2rem] w-fit mb-4 overflow-x-auto max-w-full">
        <button 
          onClick={() => setActiveTab('Monitor')}
          className={`px-10 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-3 whitespace-nowrap ${activeTab === 'Monitor' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <span className="text-lg">🎯</span> Order Monitor
        </button>
        <button 
          onClick={() => setActiveTab('Demand')}
          className={`px-10 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-3 whitespace-nowrap ${activeTab === 'Demand' ? 'bg-white text-blue-700 shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <span className="text-lg">🛒</span> Customer Demand
        </button>
        <button 
          onClick={() => setActiveTab('Loaded')}
          className={`px-10 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-3 whitespace-nowrap ${activeTab === 'Loaded' ? 'bg-white text-indigo-700 shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <span className="text-lg">📦</span> Loaded Fleet
        </button>
        <button 
          onClick={() => setActiveTab('Empty')}
          className={`px-10 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-3 whitespace-nowrap ${activeTab === 'Empty' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <span className="text-lg">🚛</span> Empty Trucks
        </button>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden min-h-[550px]">
        {activeTab === 'Monitor' && (
           <div className="animate-in slide-in-from-top-4 duration-300">
             <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex bg-slate-200 p-1 rounded-2xl w-fit">
                   {['Open', 'Ongoing', 'Completed'].map((t) => (
                     <button
                       key={t}
                       onClick={() => setMonitorSubTab(t as any)}
                       className={`px-8 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${monitorSubTab === t ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                     >
                       {t}
                     </button>
                   ))}
                </div>
                <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Fulfillment Pipeline</h2>
             </div>

             <div className="p-8">
               <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <tr>
                        <th className="px-6 py-4">Customer / Brand</th>
                        <th className="px-6 py-4 text-center">Req / Del</th>
                        <th className="px-6 py-4">Logistics Allocation</th>
                        <th className="px-6 py-4 text-right">Action</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {(monitorSubTab === 'Open' ? openBookings : monitorSubTab === 'Ongoing' ? ongoingBookings : completedBookings).map(b => {
                       const assignedTrucks = getAssignedTrucks(b.id);
                       const del = Math.max(0, b.deliveredBags);
                       const req = Math.max(0, b.bagsRequired);
                       const remainingToAssign = req - b.assignedBags;
                       
                       return (
                        <tr key={b.id} className="hover:bg-slate-50 transition-colors group">
                           <td className="px-6 py-8">
                              <p className="font-black text-lg text-slate-900 tracking-tight uppercase">{b.name}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{b.brand}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">• #{b.id}</span>
                              </div>
                           </td>
                           <td className="px-6 py-8 text-center">
                              <div className="flex flex-col items-center">
                                 <p className="text-2xl font-black text-slate-900 tabular-nums tracking-tighter">{req}</p>
                                 <p className="text-[9px] font-black text-green-600 uppercase">({del} delivered)</p>
                              </div>
                           </td>
                           <td className="px-6 py-8">
                              {assignedTrucks.length > 0 ? (
                                <div className="space-y-2">
                                   {assignedTrucks.map(t => {
                                      const bIdx = t.bookingIds.indexOf(b.id);
                                      const bagsOnThisTruck = Math.max(0, t.bagsPerBooking?.[bIdx] || 0);
                                      return (
                                        <div key={t.id} className="flex items-center gap-3 bg-white border border-slate-100 p-2 rounded-xl shadow-sm">
                                           <span className="text-xs">🚛</span>
                                           <div className="flex-1">
                                              <p className="font-black text-[9px] text-slate-700 uppercase tracking-tighter">{t.number}</p>
                                              <p className="text-[8px] font-bold text-slate-400 uppercase">{t.status}</p>
                                           </div>
                                           <div className="text-right">
                                              <p className="font-black text-[10px] text-blue-600">{bagsOnThisTruck} Bags</p>
                                           </div>
                                        </div>
                                      );
                                   })}
                                </div>
                              ) : (
                                <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Awaiting Logistics</p>
                              )}
                           </td>
                           <td className="px-6 py-8 text-right">
                              <div className="flex justify-end gap-2">
                                {monitorSubTab !== 'Completed' && (
                                  <button onClick={() => setEditingOrder(b)} className="p-3 bg-slate-100 text-slate-500 rounded-xl hover:bg-blue-50 transition-all">✏️</button>
                                )}
                                {monitorSubTab === 'Open' && (
                                  <button 
                                    onClick={() => onFulfillBooking(b)}
                                    className="px-6 py-3 bg-blue-600 text-white font-black text-[9px] uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all shadow-lg active:scale-95"
                                  >
                                    Assign Logistics
                                  </button>
                                )}
                                {monitorSubTab === 'Ongoing' && (
                                  remainingToAssign > 0 ? (
                                    <button 
                                      onClick={() => onFulfillBooking(b)}
                                      className="px-6 py-3 bg-indigo-600 text-white font-black text-[9px] uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95"
                                    >
                                      Assign Logistics ({remainingToAssign} Left)
                                    </button>
                                  ) : (
                                    <span className="text-[10px] font-black text-green-600 uppercase tracking-widest italic bg-green-50 px-4 py-2 rounded-lg border border-green-100">
                                      Fully Assigned
                                    </span>
                                  )
                                )}
                                {monitorSubTab === 'Completed' && (
                                  <button 
                                    onClick={() => setSelectedOrder(b)}
                                    className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all active:scale-95 border border-slate-200"
                                    title="View Order Details"
                                  >
                                    👁️ Details
                                  </button>
                                )}
                              </div>
                           </td>
                        </tr>
                       );
                     })}
                  </tbody>
               </table>
             </div>
           </div>
        )}

        {activeTab === 'Demand' && (
          <div className="animate-in slide-in-from-left-4 duration-300">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-blue-50/30">
              <h2 className="text-xs font-black text-blue-900 uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="w-8 h-0.5 bg-blue-600 rounded-full"></span>
                Demand Queue
              </h2>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Order / Brand</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Customer Entity</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Remaining Gap</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Policy Check</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(pendingBookings.filter(b => b.status === 'Open' && (b.bagsRequired - b.assignedBags) > 0)).map((b) => {
                  const gap = Math.max(0, b.bagsRequired - b.assignedBags);
                  
                  return (
                    <tr key={b.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-8 py-8">
                         <p className="font-black text-slate-400 text-sm italic">#{b.id}</p>
                         <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{b.brand}</p>
                      </td>
                      <td className="px-8 py-8">
                        <p className="font-black text-xl text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors uppercase">{b.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate max-w-xs">{b.address}</p>
                      </td>
                      <td className="px-8 py-8 text-center">
                        <p className="text-3xl font-black text-orange-600 tracking-tighter tabular-nums">{gap}</p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Bags Pending</p>
                      </td>
                      <td className="px-8 py-8">
                        <div className="flex flex-col gap-1">
                          <span className={`px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest border w-fit ${b.paymentMode === 'Credit' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                            {b.paymentMode}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-8 text-right">
                        <div className="flex justify-end gap-2">
                           <button onClick={() => setEditingOrder(b)} className="px-4 py-3 bg-slate-100 text-slate-500 rounded-2xl hover:bg-blue-50 transition-all font-black text-[9px] uppercase">✏️ Correct</button>
                           <button 
                            onClick={() => onFulfillBooking(b)}
                            className="px-8 py-4 bg-slate-950 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-blue-600 transition-all shadow-xl active:scale-95"
                          >
                            Sequence Load
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Loaded' && (
          <div className="animate-in slide-in-from-right-4 duration-300">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-indigo-50/30">
              <h2 className="text-xs font-black text-indigo-900 uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="w-8 h-0.5 bg-indigo-600 rounded-full"></span>
                Assets with Standing Payload
              </h2>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Truck / Capacity</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Load Status</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadedTrucks.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-8">
                      <p className="font-black text-2xl text-slate-900 tracking-tight">{t.number}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cap: {t.capacity}</span>
                        <span className="text-[8px] bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded font-black uppercase">{t.brands[0] || 'Mixed'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-center">
                      <div className="flex flex-col items-center">
                        <p className={`text-3xl font-black tracking-tighter ${t.bags >= t.capacity ? 'text-green-600' : 'text-indigo-600'}`}>{Math.max(0, t.bags)}</p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bags on Board</p>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-right">
                      <button 
                        onClick={() => onInstruct(t)}
                        className="px-8 py-4 bg-slate-950 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-600 transition-all shadow-xl"
                      >
                        Action Gate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'Empty' && (
          <div className="animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="w-8 h-0.5 bg-slate-400 rounded-full"></span>
                Idle / Ready Registered Fleet
              </h2>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Truck Info</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Category</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Authorized Limit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emptyTrucks.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-8">
                      <p className="font-black text-2xl text-slate-900 tracking-tight">{t.number}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Driver: {t.driverName || 'UNASSIGNED'}</p>
                    </td>
                    <td className="px-8 py-8 text-center">
                       <span className={`px-4 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-widest border ${t.capacity >= 1400 ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>
                          {t.capacity >= 1400 ? 'FACTORY UNIT' : 'DELIVERY UNIT'}
                       </span>
                    </td>
                    <td className="px-8 py-8 text-right font-black text-slate-900 tracking-tighter text-xl italic uppercase">
                       {t.capacity} Bags Max
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md animate-in fade-in">
           <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8">
              <div className="p-8 space-y-6">
                 <div className="flex justify-between items-center">
                    <h2 className="text-xl font-black text-slate-900 uppercase">Correct Order Manifest</h2>
                    <span className="text-[10px] font-black text-slate-400 uppercase">Ref #{editingOrder.id}</span>
                 </div>
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase">Brand Product</label>
                       <select 
                         value={editingOrder.brand}
                         onChange={e => setEditingOrder({...editingOrder, brand: e.target.value as any})}
                         className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold"
                       >
                         {(['Regular', 'OPC', 'SRC', 'Supreme'] as CementBrand[]).map(br => <option key={br} value={br}>{br}</option>)}
                       </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase">Bags Required</label>
                          <input 
                            type="number"
                            value={editingOrder.bagsRequired}
                            onChange={e => {
                               const val = Number(e.target.value);
                               if (val >= editingOrder.assignedBags) {
                                  setEditingOrder({...editingOrder, bagsRequired: val});
                               }
                            }}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-xl text-blue-600"
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase">Rate per Bag</label>
                          <input 
                            type="number"
                            value={editingOrder.ratePerBag}
                            onChange={e => setEditingOrder({...editingOrder, ratePerBag: Number(e.target.value)})}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-xl text-green-600"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Payment Mode</label>
                       <div className="grid grid-cols-2 gap-2">
                          {['COD', 'Online', 'Cheque', 'Credit'].map(m => (
                            <button 
                              key={m}
                              onClick={() => setEditingOrder({...editingOrder, paymentMode: m as any})}
                              className={`py-2 rounded-lg font-bold text-[10px] uppercase border-2 transition-all ${editingOrder.paymentMode === m ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 text-slate-400'}`}
                            >
                              {m}
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button onClick={handleUpdateAction} className="flex-1 py-4 bg-slate-900 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-blue-600 shadow-lg">Commit Changes</button>
                    <button onClick={() => setEditingOrder(null)} className="px-8 py-4 bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest rounded-xl">Discard</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden relative border border-slate-200 animate-in slide-in-from-bottom-10">
            <div className="h-3 bg-green-600"></div>
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute top-8 right-8 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-900 transition-all"
            >
              ✕
            </button>
            <div className="p-10 space-y-8">
              <header className="flex items-center gap-6">
                <div className="w-20 h-20 bg-green-50 rounded-3xl flex items-center justify-center text-4xl text-green-600 shadow-inner border border-green-100">
                  📜
                </div>
                <div>
                  <h2 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Order Final Manifest</h2>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Reference #{selectedOrder.id} • {selectedOrder.brand}</p>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Customer Account</p>
                    <p className="text-xl font-black text-slate-900 uppercase">{selectedOrder.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{selectedOrder.address}</p>
                 </div>
                 <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fulfillment Metrics</p>
                    <p className="text-xl font-black text-green-700">100% Complete</p>
                    <p className="text-xs text-slate-500 mt-1">{selectedOrder.deliveredBags} Bags Delivered</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Financial Summary</h4>
                 <div className="bg-slate-900 p-6 rounded-2xl text-white flex justify-between items-center">
                    <div>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Total Transaction Value</p>
                       <p className="text-2xl font-black">PKR {(selectedOrder.deliveredBags * selectedOrder.ratePerBag).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <span className="px-3 py-1 bg-green-500 text-white rounded-lg font-black text-[9px] uppercase tracking-widest">
                         {selectedOrder.paymentStatus}
                       </span>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Payment: {selectedOrder.paymentMode}</p>
                    </div>
                 </div>
              </div>

              <button 
                onClick={() => setSelectedOrder(null)} 
                className="w-full py-4 bg-slate-950 text-white font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-slate-800 transition-all shadow-xl"
              >
                Close Manifest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseControlView;
