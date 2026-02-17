
import React, { useState } from 'react';
import { CustomerBooking, Truck, Assignment } from '../types';

interface DeliveryAssignmentViewProps {
  booking: CustomerBooking | null;
  warehouseStock: number;
  loadedTrucks: Truck[];
  onAssign: (assignment: Assignment) => void;
}

const DeliveryAssignmentView: React.FC<DeliveryAssignmentViewProps> = ({ booking, warehouseStock, loadedTrucks, onAssign }) => {
  const [source, setSource] = useState<'Stock' | 'Loaded'>('Stock');
  const [bags, setBags] = useState(0);
  const [selectedTruckId, setSelectedTruckId] = useState(loadedTrucks[0]?.id || '');

  if (!booking) return null;

  const handleConfirm = () => {
    // Add missing required 'brand' property to comply with Assignment interface
    onAssign({
      id: `as-${Math.random()}`,
      bookingId: booking.id,
      truckId: source === 'Stock' ? 'Internal' : (loadedTrucks.find(t => t.id === selectedTruckId)?.number || 'Unknown'),
      source,
      bags,
      brand: booking.brand,
      status: 'Assigned'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase tracking-tighter">Delivery Assignment</h1>
          <p className="text-slate-500 font-medium tracking-wide">Fulfilling Booking <span className="text-blue-600 font-black">#{booking.id}</span></p>
        </div>
        <div className="bg-slate-950 px-8 py-5 rounded-3xl text-white shadow-xl flex items-center gap-10">
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Required</p>
            <p className="text-2xl font-black tracking-tighter">{booking.bagsRequired}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Delivered</p>
            <p className="text-2xl font-black tracking-tighter text-green-500">{booking.deliveredBags}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Remaining</p>
            <p className="text-2xl font-black tracking-tighter text-orange-500">{booking.bagsRequired - booking.deliveredBags}</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-10">
          <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
             <span className="w-8 h-0.5 bg-blue-600 rounded-full"></span>
             Assign Delivery Source
          </h2>
          
          <div className="space-y-6">
            <div className="flex gap-4">
              <button onClick={() => setSource('Stock')} className={`flex-1 p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${source === 'Stock' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                <span className="text-3xl">📦</span>
                <span className="font-black text-xs uppercase tracking-widest">From Stock</span>
              </button>
              <button onClick={() => setSource('Loaded')} className={`flex-1 p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${source === 'Loaded' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                <span className="text-3xl">🚛</span>
                <span className="font-black text-xs uppercase tracking-widest">From Truck</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quantity to Dispatch</label>
                <input 
                  type="number" 
                  value={bags || ''} 
                  onChange={e => setBags(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-100 p-6 rounded-2xl text-4xl font-black outline-none focus:border-blue-500 transition-all text-center" 
                  placeholder="0"
                />
              </div>

              {source === 'Loaded' && (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Loaded Truck</label>
                  <select 
                    value={selectedTruckId}
                    onChange={e => setSelectedTruckId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-black outline-none focus:border-indigo-500"
                  >
                    {loadedTrucks.map(t => <option key={t.id} value={t.id}>{t.number} ({t.bags} Bags)</option>)}
                  </select>
                </div>
              )}
            </div>

            <button 
              onClick={handleConfirm}
              className="w-full py-5 bg-slate-950 text-white font-black uppercase tracking-widest rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-95"
            >
              CONFIRM ASSIGNMENT
            </button>
          </div>
        </section>

        <section className="space-y-6">
           <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Inventory Context</h2>
           <div className="grid grid-cols-1 gap-4">
              <div className="bg-blue-600 p-8 rounded-[2rem] text-white shadow-xl flex items-center justify-between">
                 <div>
                    <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-1">Warehouse Stock Available</p>
                    <p className="text-4xl font-black tracking-tighter">{warehouseStock.toLocaleString()}</p>
                 </div>
                 <div className="text-5xl opacity-20">📦</div>
              </div>
              <div className="bg-indigo-700 p-8 rounded-[2rem] text-white shadow-xl flex items-center justify-between">
                 <div>
                    <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-1">Loaded Trucks at WH</p>
                    <p className="text-4xl font-black tracking-tighter">{loadedTrucks.length}</p>
                 </div>
                 <div className="text-5xl opacity-20">🚛</div>
              </div>
              <div className="bg-orange-500 p-8 rounded-[2rem] text-white shadow-xl flex items-center justify-between">
                 <div>
                    <p className="text-[10px] font-black text-orange-200 uppercase tracking-widest mb-1">Trucks Arriving Soon</p>
                    <p className="text-4xl font-black tracking-tighter">2</p>
                 </div>
                 <div className="text-5xl opacity-20">🛰️</div>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

export default DeliveryAssignmentView;
