
import React, { useState } from 'react';
import { CompanyBooking, CementBrand } from '../types';

interface BookingItem {
  brand: CementBrand;
  tons: number;
  bags: number;
  source: 'Self' | 'Other';
  entityName?: string;
}

interface CompanyBookingViewProps {
  bookings: CompanyBooking[];
  onSave: (bookings: CompanyBooking[]) => void;
  onUpdate: (booking: CompanyBooking) => void;
  onManageDispatch: (bookingId: string) => void;
}

const CompanyBookingView: React.FC<CompanyBookingViewProps> = ({ bookings, onSave, onUpdate, onManageDispatch }) => {
  const [manifest, setManifest] = useState<BookingItem[]>([]);
  const [currentBrand, setCurrentBrand] = useState<CementBrand>('Regular');
  const [currentTons, setCurrentTons] = useState(0);
  const [currentSource, setCurrentSource] = useState<'Self' | 'Other'>('Self');
  const [currentEntity, setCurrentEntity] = useState('');
  const [remarks, setRemarks] = useState('');
  
  // Edit state
  const [editingBooking, setEditingBooking] = useState<CompanyBooking | null>(null);

  const brands: CementBrand[] = ['Regular', 'OPC', 'SRC', 'Supreme'];

  const handleAddToManifest = () => {
    if (currentTons <= 0) return;
    if (currentSource === 'Other' && !currentEntity.trim()) {
      alert("Please specify the Company/Individual entity for consent booking.");
      return;
    }

    const newItem: BookingItem = {
      brand: currentBrand,
      tons: currentTons,
      bags: currentTons * 20,
      source: currentSource,
      entityName: currentSource === 'Other' ? currentEntity : 'Lucky Cement (Own)'
    };
    setManifest([...manifest, newItem]);
    setCurrentTons(0);
    setCurrentEntity('');
  };

  const removeFromManifest = (idx: number) => {
    const newManifest = [...manifest];
    newManifest.splice(idx, 1);
    setManifest(newManifest);
  };

  const handleFinalizeAll = () => {
    if (manifest.length === 0) return;
    
    const newBookings: CompanyBooking[] = manifest.map(item => ({
      id: `BK-${Math.floor(100 + Math.random() * 900)}-${item.brand.substring(0, 3).toUpperCase()}`,
      date: new Date().toLocaleDateString(),
      tons: item.tons,
      bags: item.bags,
      brand: item.brand,
      remarks: remarks || 'Batch Factory Lift',
      assignedBags: 0,
      source: item.source,
      entityName: item.entityName
    }));

    onSave(newBookings);
    setManifest([]);
    setRemarks('');
  };

  const handleUpdateAction = () => {
    if (editingBooking) {
      onUpdate(editingBooking);
      setEditingBooking(null);
    }
  };

  const totalBagsInManifest = manifest.reduce((acc, item) => acc + item.bags, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Factory Quota Hub</h1>
          <p className="text-slate-500 font-medium tracking-wide">Strategic Primary Supply & Consent Management</p>
        </div>
        <div className="bg-slate-950 px-6 py-3 rounded-2xl text-white shadow-xl flex items-center gap-4 border border-slate-800">
           <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fixed Supplier: Lucky Cement</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5 space-y-6">
           <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-8 relative overflow-hidden h-fit">
             <div className="absolute top-0 right-0 p-8 opacity-5 text-[8rem] pointer-events-none">🏭</div>
             <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-4 border-b border-slate-50 pb-4">Quota Manifest Builder</h2>
             
             {/* Booking Source Toggle */}
             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">1. Booking Source Authority</label>
                <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                   <button 
                    onClick={() => setCurrentSource('Self')}
                    className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${currentSource === 'Self' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Our Own Quota
                   </button>
                   <button 
                    onClick={() => setCurrentSource('Other')}
                    className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${currentSource === 'Other' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                     Other Co/Individual
                   </button>
                </div>
             </div>

             {currentSource === 'Other' && (
                <div className="space-y-2 animate-in slide-in-from-top-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entity Name (Consent Provider)</label>
                   <input 
                    type="text"
                    value={currentEntity}
                    onChange={e => setCurrentEntity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold text-slate-800 outline-none focus:border-orange-500 shadow-inner"
                    placeholder="Enter Company or Individual name..."
                   />
                </div>
             )}

             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{currentSource === 'Other' ? '2' : '2'}. Select Product Brand</label>
                <div className="grid grid-cols-2 gap-2">
                   {brands.map(b => (
                     <button
                       key={b}
                       type="button"
                       onClick={() => setCurrentBrand(b)}
                       className={`py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${currentBrand === b ? 'bg-blue-600 text-white border-blue-600 shadow-lg' : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300'}`}
                     >
                       {b}
                     </button>
                   ))}
                </div>
             </div>

             <div className="space-y-4">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">3. Quantity to Add (Tons)</label>
               <div className="relative">
                 <input 
                   type="number" 
                   value={currentTons || ''}
                   onChange={e => setCurrentTons(Number(e.target.value))}
                   className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-2xl font-black text-4xl text-blue-600 focus:border-blue-500 outline-none transition-all text-center" 
                   placeholder="0"
                 />
                 <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-slate-200 uppercase tracking-widest pointer-events-none">Tons</span>
               </div>
               <p className="text-center text-[9px] font-bold text-slate-400 uppercase italic">Equivalent to {currentTons * 20} bags</p>
             </div>

             <button 
               onClick={handleAddToManifest}
               disabled={currentTons <= 0}
               className={`w-full py-5 font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl transition-all active:scale-95 ${currentTons <= 0 ? 'bg-slate-100 text-slate-300' : 'bg-slate-900 text-white hover:bg-blue-600'}`}
             >
               + Add to Booking Manifest
             </button>
           </div>

           {manifest.length > 0 && (
             <div className="bg-slate-950 rounded-[2.5rem] p-10 text-white shadow-2xl space-y-8 animate-in slide-in-from-top-4">
                <header className="flex justify-between items-center border-b border-white/10 pb-4">
                   <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Manifest Review</h3>
                   <span className="text-xl font-black text-blue-400">{manifest.length} Items</span>
                </header>
                <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                   {manifest.map((item, idx) => (
                     <div key={idx} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl group">
                        <div className="flex-1">
                           <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${item.source === 'Other' ? 'bg-orange-500' : 'bg-blue-500'}`}></span>
                              <p className="font-black text-sm uppercase tracking-tight">{item.brand}</p>
                           </div>
                           <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5">
                              {item.tons} Tons • {item.entityName}
                           </p>
                        </div>
                        <div className="flex items-center gap-4">
                           <p className="font-black text-blue-400">{item.bags} Bags</p>
                           <button onClick={() => removeFromManifest(idx)} className="w-6 h-6 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all text-[8px]">✕</button>
                        </div>
                     </div>
                   ))}
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Batch Remarks</label>
                  <textarea 
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    rows={2} 
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-blue-500"
                    placeholder="Internal reference for this batch..."
                  />
                  <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                     <div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Cumulative Load</p>
                        <p className="text-2xl font-black text-white">{totalBagsInManifest} <span className="text-xs text-slate-500">Bags</span></p>
                     </div>
                     <button 
                       onClick={handleFinalizeAll}
                       className="px-8 py-4 bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-blue-700 shadow-lg active:scale-95 transition-all"
                     >
                       Finalize All Bookings
                     </button>
                  </div>
                </div>
             </div>
           )}
        </section>

        <section className="lg:col-span-7 space-y-6">
           <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
             <span className="w-12 h-0.5 bg-blue-600 rounded-full"></span>
             Factory Booking Ledger
           </h2>

           <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden min-h-[400px]">
              <table className="w-full text-left">
                 <thead className="bg-slate-950 text-white">
                    <tr>
                       <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Source / Brand</th>
                       <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Assigned / Total</th>
                       <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {bookings.map(b => {
                      const percent = (b.assignedBags / b.bags) * 100;
                      const isCompleted = percent >= 100;

                      return (
                        <tr key={b.id} className={`hover:bg-slate-50 transition-all group ${isCompleted ? 'opacity-40 grayscale' : ''}`}>
                           <td className="px-8 py-8">
                              <div className="flex items-center gap-3">
                                 <span className={`px-2 py-0.5 rounded text-[7px] font-black uppercase ${b.source === 'Other' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                                    {b.source === 'Other' ? 'CONSENT' : 'OWN QUOTA'}
                                 </span>
                                 <p className="font-black text-lg text-slate-800 uppercase tracking-tight">{b.id}</p>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{b.brand}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase">• {b.entityName}</span>
                              </div>
                           </td>
                           <td className="px-8 py-8">
                              <div className="flex flex-col items-center">
                                 <div className="flex items-baseline gap-1">
                                    <span className={`font-black text-lg ${isCompleted ? 'text-green-600' : 'text-slate-900'}`}>{b.assignedBags}</span>
                                    <span className="text-xs font-bold text-slate-400">/ {b.bags}</span>
                                 </div>
                                 <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                                    <div className={`h-full transition-all ${isCompleted ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${percent}%` }}></div>
                                 </div>
                              </div>
                           </td>
                           <td className="px-8 py-8 text-right">
                              <div className="flex justify-end gap-2">
                                 {!isCompleted && (
                                   <>
                                     <button 
                                        onClick={() => setEditingBooking(b)}
                                        className="p-2.5 bg-slate-100 text-slate-500 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all"
                                        title="Edit Quota"
                                     >
                                        ✏️
                                     </button>
                                     <button 
                                        onClick={() => onManageDispatch(b.id)}
                                        className="px-6 py-2.5 bg-slate-900 text-white font-black text-[9px] uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all shadow-lg"
                                     >
                                        Dispatch
                                     </button>
                                   </>
                                 )}
                                 {isCompleted && (
                                   <span className="text-[9px] font-black text-green-600 uppercase tracking-widest italic bg-green-50 px-3 py-1 rounded-lg border border-green-100">Closed</span>
                                 )}
                              </div>
                           </td>
                        </tr>
                      );
                    })}
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-8 py-32 text-center text-slate-300 font-black uppercase tracking-[0.4em] italic">
                          No active lifting quotas in system
                        </td>
                      </tr>
                    )}
                 </tbody>
              </table>
           </div>
        </section>
      </div>

      {/* Edit Quota Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md animate-in fade-in">
           <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8">
              <div className="p-8 space-y-6">
                 <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Edit Lifting Quota</h2>
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Authority Entity</label>
                       <input 
                        type="text"
                        value={editingBooking.entityName}
                        onChange={e => setEditingBooking({...editingBooking, entityName: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold"
                       />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Product Brand</label>
                          <select 
                            value={editingBooking.brand}
                            onChange={e => setEditingBooking({...editingBooking, brand: e.target.value as any})}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-bold"
                          >
                            {brands.map(br => <option key={br} value={br}>{br}</option>)}
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tons Limit</label>
                          <input 
                            type="number"
                            value={editingBooking.tons}
                            onChange={e => {
                                const val = Number(e.target.value);
                                const minBags = editingBooking.assignedBags;
                                const newBags = val * 20;
                                if (newBags >= minBags) {
                                  setEditingBooking({...editingBooking, tons: val, bags: newBags});
                                }
                            }}
                            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-xl text-blue-600"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Internal Remarks</label>
                       <textarea 
                         value={editingBooking.remarks}
                         onChange={e => setEditingBooking({...editingBooking, remarks: e.target.value})}
                         className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-medium"
                         rows={2}
                       />
                    </div>
                 </div>
                 <div className="flex gap-3">
                    <button onClick={handleUpdateAction} className="flex-1 py-4 bg-blue-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-blue-700 shadow-lg">Save Corrections</button>
                    <button onClick={() => setEditingBooking(null)} className="px-8 py-4 bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest rounded-xl">Cancel</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CompanyBookingView;
