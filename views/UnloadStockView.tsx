
import React, { useState, useMemo } from 'react';
import { Truck, CementBrand } from '../types';

interface UnloadStockViewProps {
  truck: Truck | null;
  onConfirm: (id: string, brand: CementBrand, qty: number) => void;
  onCancel: () => void;
}

const UnloadStockView: React.FC<UnloadStockViewProps> = ({ truck, onConfirm, onCancel }) => {
  const [selectedBrand, setSelectedBrand] = useState<CementBrand | null>(null);
  const [unloadQty, setUnloadQty] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  if (!truck) return null;

  const truckSegments = useMemo(() => {
    return truck.brands.map((brand, idx) => ({
      brand,
      bags: truck.bagsPerBooking[idx] || 0
    }));
  }, [truck]);

  const activeSegment = truckSegments.find(s => s.brand === selectedBrand);

  const handleConfirm = () => {
    if (!selectedBrand) {
        alert("Please select a payload segment first.");
        return;
    }
    if (unloadQty <= 0) {
        alert("Please enter a quantity greater than 0 to proceed.");
        return;
    }

    onConfirm(truck.id, selectedBrand, unloadQty);
    
    // UI Feedback
    setShowSuccess(true);
    setUnloadQty(0);
    setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-300">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase italic">Unload to Stock</h1>
          <p className="text-slate-500 font-medium italic">Offloading vehicle payload into floor inventory</p>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-900 font-black text-xs uppercase tracking-widest">✕ Cancel</button>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-[10rem] pointer-events-none">📥</div>
        
        {showSuccess && (
          <div className="absolute inset-0 bg-green-500/95 flex flex-col items-center justify-center text-white z-50 animate-in fade-in duration-300">
             <span className="text-6xl mb-4">✅</span>
             <p className="text-2xl font-black uppercase tracking-widest">Unload Successful</p>
             <p className="text-sm font-medium mt-2">Bags moved to floor stock</p>
          </div>
        )}

        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Select Segment to Unload</label>
          <div className="grid grid-cols-1 gap-3">
             {truckSegments.map(s => (
               <button
                 key={s.brand}
                 onClick={() => { setSelectedBrand(s.brand); setUnloadQty(0); }}
                 className={`p-6 rounded-2xl border-2 transition-all flex justify-between items-center ${selectedBrand === s.brand ? 'border-blue-600 bg-blue-50' : 'border-slate-50 bg-slate-50 opacity-70 hover:opacity-100'}`}
               >
                 <div>
                    <p className={`font-black text-lg ${selectedBrand === s.brand ? 'text-blue-700' : 'text-slate-700'} uppercase tracking-tight`}>{s.brand}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Current Payload Segment</p>
                 </div>
                 <div className="text-right">
                    <p className={`text-2xl font-black ${selectedBrand === s.brand ? 'text-blue-600' : 'text-slate-900'}`}>{s.bags}</p>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Bags on Board</p>
                 </div>
               </button>
             ))}
          </div>
        </div>

        {selectedBrand && (
          <div className="space-y-6 animate-in slide-in-from-top-4">
            <div className="space-y-3">
              <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Bags to Store</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={unloadQty || ''}
                  onChange={e => {
                    const val = Number(e.target.value);
                    setUnloadQty(Math.max(0, Math.min(activeSegment?.bags || 0, val)));
                  }}
                  className="w-full bg-slate-50 border-2 border-slate-100 p-8 rounded-3xl text-6xl font-black text-slate-900 focus:border-blue-500 outline-none text-center transition-all" 
                  placeholder="0"
                />
                <p className="text-center text-[10px] font-black text-slate-400 uppercase mt-3 italic tracking-widest">Available on truck: {activeSegment?.bags} Bags</p>
              </div>
            </div>

            <button 
              onClick={handleConfirm}
              className="w-full py-6 bg-slate-950 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-95"
            >
              EXECUTE UNLOAD
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnloadStockView;
