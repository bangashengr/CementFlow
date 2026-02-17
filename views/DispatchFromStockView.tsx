
import React, { useState, useMemo } from 'react';
import { Truck, CustomerBooking } from '../types';

interface DispatchFromStockViewProps {
  availableBags: number;
  bookings: CustomerBooking[];
  idleTrucks: Truck[];
  onConfirm: (bookingId: string, truckId: string, qty: number) => void;
  onBack: () => void;
}

const DispatchFromStockView: React.FC<DispatchFromStockViewProps> = ({ availableBags, bookings, idleTrucks, onConfirm, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);
  const [qty, setQty] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filteredBookings = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return bookings;
    return bookings.filter(b => 
      b.name.toLowerCase().includes(query) || 
      b.id.toLowerCase().includes(query)
    );
  }, [bookings, searchQuery]);

  const selectedBooking = bookings.find(b => b.id === selectedBookingId);
  const selectedTruck = idleTrucks.find(t => t.id === selectedTruckId);

  const remainingRequirement = selectedBooking 
    ? (selectedBooking.bagsRequired - selectedBooking.assignedBags) 
    : 0;

  const handleConfirm = () => {
    if (selectedBookingId && selectedTruckId && qty > 0) {
      onConfirm(selectedBookingId, selectedTruckId, qty);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Dispatch From Store Stock</h1>
          <p className="text-slate-500 font-medium">Outbound fulfillment using floor inventory</p>
        </div>
        <button onClick={onBack} className="text-slate-400 hover:text-slate-950 font-black text-xs uppercase tracking-widest">✕ Cancel</button>
      </header>

      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="p-10 space-y-10">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Stock Status */}
             <div className="p-8 bg-blue-600 rounded-[2.5rem] text-white shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-1">Floor Stock Available</p>
                  <p className="text-4xl font-black tracking-tighter">{availableBags.toLocaleString()}</p>
                </div>
                <div className="text-5xl opacity-20">📦</div>
             </div>
             
             {/* Truck Status */}
             <div className="p-8 bg-indigo-700 rounded-[2.5rem] text-white shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-1">Available Idle Fleet</p>
                  <p className="text-4xl font-black tracking-tighter">{idleTrucks.length}</p>
                </div>
                <div className="text-5xl opacity-20">🚛</div>
             </div>
          </div>

          <div className="space-y-6">
            {/* 1. Select Booking */}
            <div className="space-y-3 relative">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">1. Link to Customer Booking</label>
              <input 
                type="text"
                placeholder="Search business name or booking ID..."
                value={searchQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-lg outline-none focus:border-blue-500"
              />
              {isDropdownOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto custom-scrollbar">
                   {filteredBookings.map(b => (
                     <div 
                       key={b.id} 
                       onClick={() => { setSelectedBookingId(b.id); setSearchQuery(b.name); setIsDropdownOpen(false); }}
                       className="p-5 border-b border-slate-50 hover:bg-blue-50 cursor-pointer flex justify-between items-center group"
                     >
                       <div>
                         <p className="font-black text-slate-900 group-hover:text-blue-700">{b.name}</p>
                         <p className="text-[10px] font-bold text-slate-400 uppercase">ID: {b.id} • Req: {b.bagsRequired} • Assigned: {b.assignedBags}</p>
                       </div>
                       <span className="text-xs font-black text-blue-600 uppercase tracking-widest">Select</span>
                     </div>
                   ))}
                </div>
              )}
            </div>

            {/* 2. Select Truck */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2. Assign Transport Vehicle</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                 {idleTrucks.map(t => (
                   <button
                     key={t.id}
                     onClick={() => setSelectedTruckId(t.id)}
                     className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${selectedTruckId === t.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-lg' : 'border-slate-50 bg-slate-50 text-slate-400'}`}
                   >
                     <span className="font-black text-sm">{t.number}</span>
                     <span className="text-[8px] font-black uppercase tracking-widest">{t.type} Fleet</span>
                   </button>
                 ))}
                 {idleTrucks.length === 0 && <p className="col-span-4 text-center py-4 text-xs font-bold text-red-400 italic">No idle trucks available for dispatch</p>}
              </div>
            </div>

            {/* 3. Set Quantity */}
            {selectedBooking && selectedTruck && (
              <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white animate-in zoom-in-95">
                 <div className="flex justify-between items-end mb-8">
                    <div>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Dispatching For</p>
                       <p className="text-2xl font-black">{selectedBooking.name}</p>
                       <p className="text-xs text-slate-400 mt-1">{selectedBooking.address}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Remaining Goal</p>
                       <p className="text-3xl font-black text-orange-400">{remainingRequirement} <span className="text-xs text-slate-500">Bags</span></p>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block text-center">Bags to Load from Floor</label>
                    <div className="relative">
                      <input 
                        type="number"
                        value={qty || ''}
                        onChange={e => setQty(Math.min(availableBags, remainingRequirement, Number(e.target.value)))}
                        className="w-full bg-white/5 border-2 border-white/10 p-8 rounded-[2rem] text-6xl font-black text-center text-blue-400 outline-none focus:border-blue-500 transition-all"
                        placeholder="0"
                      />
                      <span className="absolute right-10 top-1/2 -translate-y-1/2 text-white/10 text-4xl font-black pointer-events-none">BAGS</span>
                    </div>
                 </div>

                 <button 
                   onClick={handleConfirm}
                   className="w-full mt-10 py-6 bg-blue-600 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-700 transition-all active:scale-95"
                 >
                   AUTHORIZE OUTBOUND DISPATCH
                 </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default DispatchFromStockView;
