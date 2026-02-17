
import React, { useState, useMemo } from 'react';
import { Truck, CustomerBooking } from '../types';

interface DeliveryConfirmationViewProps {
  truck: Truck | null;
  customerBookings: CustomerBooking[];
  onConfirm: (tId: string, bId: string, del: number, dam: number) => void;
}

const DeliveryConfirmationView: React.FC<DeliveryConfirmationViewProps> = ({ truck, customerBookings, onConfirm }) => {
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [delivered, setDelivered] = useState(0);
  const [damaged, setDamaged] = useState(0);

  if (!truck) return null;

  // Group unique customer entries (to handle merged spot sales/stock top-ups as one stop)
  const unifiedSegments = useMemo(() => {
    const map = new Map<string, { name: string, destination: string, totalBags: number, brand: string }>();
    
    truck.bookingIds.forEach((id, idx) => {
      // Use booking ID as unique key. If multiple segments share the same booking ID (like merged spot sale), sum them.
      const existing = map.get(id);
      const qty = truck.bagsPerBooking?.[idx] || 0;
      if (existing) {
        existing.totalBags += qty;
      } else {
        map.set(id, {
          name: truck.customerNames[idx],
          destination: truck.destinations[idx],
          totalBags: qty,
          brand: truck.brands[idx]
        });
      }
    });
    
    return Array.from(map.entries());
  }, [truck]);

  // Initialize selection if truck only has one unified customer
  useMemo(() => {
    if (unifiedSegments.length === 1 && !selectedBookingId) {
      setSelectedBookingId(unifiedSegments[0][0]);
    }
  }, [unifiedSegments]);

  const activeSegmentData = useMemo(() => {
    return unifiedSegments.find(([id]) => id === selectedBookingId)?.[1];
  }, [selectedBookingId, unifiedSegments]);

  // Sync delivered with ordered when booking selection changes
  useMemo(() => {
    if (activeSegmentData) {
      setDelivered(activeSegmentData.totalBags);
      setDamaged(0);
    }
  }, [activeSegmentData, selectedBookingId]);

  const handleConfirmAction = () => {
    onConfirm(truck.id, selectedBookingId, delivered, damaged);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-8">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Drop-off Confirmation</h1>
        <p className="text-slate-500 font-medium">Reporting delivery for vehicle <span className="text-blue-600 font-bold">{truck.number}</span></p>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-8 relative overflow-hidden">
        <div className="h-2 bg-green-500 absolute top-0 left-0 w-full"></div>
        
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Select Site to Confirm</label>
          <div className="grid grid-cols-1 gap-2">
            {unifiedSegments.map(([id, data]) => {
              return (
                <button
                  key={id}
                  onClick={() => setSelectedBookingId(id)}
                  className={`p-5 rounded-2xl border-2 transition-all text-left flex justify-between items-center ${selectedBookingId === id ? 'border-green-600 bg-green-50 shadow-md' : 'border-slate-50 bg-slate-50 opacity-60'}`}
                >
                  <div>
                    <p className="font-black text-slate-900 uppercase tracking-tight">{data.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">ID: #{id} • {data.destination}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-slate-200 text-slate-600 rounded text-[7px] font-black uppercase">{data.brand}</span>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Unified Load</p>
                     <p className={`font-black text-lg ${selectedBookingId === id ? 'text-green-600' : 'text-slate-500'}`}>{data.totalBags} Bags</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {selectedBookingId && activeSegmentData && (
          <div className="space-y-8 animate-in slide-in-from-top-4">
            <div className="space-y-3">
              <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Good Quantity Delivered</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={delivered || ''}
                  onChange={e => setDelivered(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl text-6xl font-black text-green-600 focus:border-green-500 outline-none text-center transition-all shadow-inner" 
                />
                <p className="text-center text-[10px] font-black text-slate-400 uppercase mt-2 italic">Scheduled Volume: {activeSegmentData.totalBags} Bags</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-red-400 uppercase tracking-widest block text-center">Damage / Shortage Report</label>
              <div className="relative">
                <input 
                    type="number" 
                    value={damaged || ''}
                    onChange={e => setDamaged(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-red-50 border border-red-100 p-5 rounded-2xl text-2xl font-black text-red-600 outline-none focus:border-red-500 transition-all text-center" 
                    placeholder="0"
                />
                <p className="text-center text-[9px] font-black text-red-300 uppercase mt-1">Shortages will be logged as inventory deviation</p>
              </div>
            </div>

            <button 
              onClick={handleConfirmAction}
              className="w-full py-6 bg-blue-600 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-700 transition-all active:scale-95"
            >
              CONFIRM DROP & FINALISE SITE
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryConfirmationView;
