
import React, { useState, useMemo, useEffect } from 'react';
import { CustomerBooking, Customer, CementBrand } from '../types';

interface BookingItem {
  id: string;
  brand: CementBrand;
  bagsRequired: number;
  ratePerBag: number;
}

interface CustomerBookingViewProps {
  customers: Customer[];
  availableStock: Record<CementBrand, number>;
  onSave: (bookings: CustomerBooking[]) => void;
}

const CustomerBookingView: React.FC<CustomerBookingViewProps> = ({ customers, availableStock, onSave }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCustId, setSelectedCustId] = useState<string | null>(null);
  
  // Local state for items in the current session
  const [bookingItems, setBookingItems] = useState<BookingItem[]>([]);
  
  // Form states for the "current" item being added
  const [currentBrand, setCurrentBrand] = useState<CementBrand>('Regular');
  const [currentBags, setCurrentBags] = useState<number>(0);
  const [currentRate, setCurrentRate] = useState<number>(1350);

  // Global settings for the whole booking session
  const [paymentMode, setPaymentMode] = useState<'COD' | 'Online' | 'Cheque' | 'Credit'>('COD');
  const [partialAllowed, setPartialAllowed] = useState(true);

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const query = searchQuery.toLowerCase();
    return customers.filter(c => 
      c.name.toLowerCase().includes(query) || 
      c.contactPerson.toLowerCase().includes(query) ||
      c.contactNo.includes(query)
    );
  }, [customers, searchQuery]);

  const selectedCustomer = customers.find(c => c.id === selectedCustId);
  
  const totalAmount = bookingItems.reduce((acc, item) => acc + (item.bagsRequired * item.ratePerBag), 0);
  const totalBags = bookingItems.reduce((acc, item) => acc + item.bagsRequired, 0);

  const handleAddItem = () => {
    if (currentBags <= 0) return;
    
    const newItem: BookingItem = {
      id: `ITEM-${Date.now()}`,
      brand: currentBrand,
      bagsRequired: currentBags,
      ratePerBag: currentRate
    };
    
    setBookingItems([...bookingItems, newItem]);
    setCurrentBags(0); // Reset quantity for next item
  };

  const removeItem = (id: string) => {
    setBookingItems(bookingItems.filter(item => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert("Please select a customer first.");
      return;
    }
    if (bookingItems.length === 0) {
      alert("Please add at least one item to the booking.");
      return;
    }

    const finalBookings: CustomerBooking[] = bookingItems.map(item => ({
      id: `DB-${Math.floor(200 + Math.random() * 700)}-${item.brand.substring(0, 3).toUpperCase()}`,
      type: selectedCustomer.type,
      name: selectedCustomer.name,
      contactPerson: selectedCustomer.contactPerson,
      contactNo: selectedCustomer.contactNo,
      address: selectedCustomer.address,
      bagsRequired: item.bagsRequired,
      deliveredBags: 0,
      assignedBags: 0,
      ratePerBag: item.ratePerBag,
      brand: item.brand,
      paymentMode: paymentMode,
      paymentStatus: 'UNPAID',
      partialAllowed: partialAllowed,
      status: 'Open'
    }));

    onSave(finalBookings);
  };

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustId(customer.id);
    setSearchQuery(customer.name);
    setIsDropdownOpen(false);
  };

  const brands: CementBrand[] = ['Regular', 'OPC', 'SRC', 'Supreme'];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-6 duration-500 pb-20">
      <header>
        <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase tracking-tighter italic underline decoration-indigo-500 decoration-8 underline-offset-8">Customer Distribution Request</h1>
        <p className="text-slate-500 font-medium italic mt-4">Order Architect: Precision Fulfillment Configurator</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Configuration */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
            <div className="h-2 bg-indigo-600"></div>
            <div className="p-10 space-y-8">
              
              {/* Customer Selection */}
              <div className="space-y-4 relative">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Search & Select Customer Entity</label>
                <div className="relative">
                  <input 
                    type="text"
                    value={searchQuery}
                    onFocus={() => setIsDropdownOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                      if (selectedCustId && e.target.value !== selectedCustomer?.name) {
                        setSelectedCustId(null);
                        setBookingItems([]); 
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-xl text-slate-800 outline-none focus:border-indigo-500 pr-12"
                    placeholder="Business Identity..."
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 text-2xl text-slate-300 pointer-events-none">
                    {selectedCustId ? '✅' : '🔍'}
                  </div>
                </div>

                {isDropdownOpen && (
                  <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden max-h-64 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2">
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map(c => (
                        <div 
                          key={c.id} 
                          onClick={() => handleSelectCustomer(c)}
                          className="p-5 hover:bg-indigo-50 cursor-pointer border-b border-slate-50 last:border-0 transition-colors group"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-black text-slate-900 group-hover:text-indigo-700 uppercase tracking-tight">{c.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{c.contactPerson} • {c.contactNo}</p>
                            </div>
                            <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[9px] font-black uppercase tracking-widest">{c.type}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-10 text-center">
                        <p className="text-slate-400 font-black uppercase tracking-widest italic">No accounts identified</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {selectedCustomer && (
                <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95">
                  <div>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Point of Contact</p>
                      <p className="font-bold text-slate-800">{selectedCustomer.contactPerson} • {selectedCustomer.contactNo}</p>
                  </div>
                  <div>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Authorized Drop-site</p>
                      <p className="text-sm font-medium text-slate-600 italic">"{selectedCustomer.address}"</p>
                  </div>
                </div>
              )}

              <div className={`space-y-6 pt-6 border-t border-slate-100 ${!selectedCustId ? 'opacity-30 pointer-events-none' : ''}`}>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
                  <span className="w-8 h-0.5 bg-indigo-600 rounded-full"></span>
                  SKU Builder (Multi-Brand Assignment)
                </h3>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">1. Brand Identification</label>
                  <div className="grid grid-cols-4 gap-3">
                    {brands.map(b => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setCurrentBrand(b)}
                        className={`py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${currentBrand === b ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg scale-105' : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300'}`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2. Requested Volume (Bags)</label>
                    <input 
                      type="number" 
                      value={currentBags || ''} 
                      onChange={e => setCurrentBags(Math.max(0, Number(e.target.value)))} 
                      className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-3xl outline-none focus:border-indigo-500 text-center" 
                      placeholder="0"
                    />
                    <p className="text-[9px] font-black text-blue-600 text-center uppercase tracking-widest">Warehouse Status: {availableStock[currentBrand] || 0} Bags Available</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">3. Competitive Rate (PKR)</label>
                    <input 
                      type="number" 
                      value={currentRate || ''} 
                      onChange={e => setCurrentRate(Math.max(0, Number(e.target.value)))} 
                      className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-3xl outline-none focus:border-indigo-500 text-center" 
                      placeholder="1350"
                    />
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={handleAddItem}
                  disabled={currentBags <= 0}
                  className={`w-full py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl ${currentBags <= 0 ? 'bg-slate-100 text-slate-300' : 'bg-slate-950 text-white hover:bg-indigo-600 active:scale-95'}`}
                >
                  + Log SKU into Manifest
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5 space-y-8">
           <section className="bg-slate-950 rounded-[3rem] p-10 text-white shadow-2xl flex flex-col border border-white/5 relative overflow-hidden h-fit">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none"></div>
              
              <header className="flex justify-between items-center border-b border-white/10 pb-6 mb-8 relative z-10">
                <div>
                  <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em]">Draft Manifest</h2>
                  <p className="text-[10px] font-bold text-blue-400 uppercase mt-1">Staging for Dispatch</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SKU Count</p>
                  <p className="text-3xl font-black tracking-tighter text-white">{bookingItems.length}</p>
                </div>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar relative z-10">
                {bookingItems.map((item) => (
                  <div key={item.id} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center justify-between group animate-in slide-in-from-right-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                        <p className="font-black text-lg tracking-tight text-white uppercase truncate">{item.brand}</p>
                      </div>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Price: PKR {item.ratePerBag.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-2xl font-black text-blue-400 tracking-tighter">{item.bagsRequired}</p>
                        <p className="text-[9px] font-black text-slate-600 uppercase">Bags</p>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all text-xs">✕</button>
                    </div>
                  </div>
                ))}

                {bookingItems.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-20">
                    <div className="text-7xl mb-6">📝</div>
                    <p className="font-black text-xs uppercase tracking-[0.3em]">Manifest Vacant</p>
                  </div>
                )}
              </div>

              <div className="pt-8 border-t border-white/10 space-y-6 mt-8 relative z-10">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Payload</p>
                    <p className="text-2xl font-black text-slate-300 tracking-tighter">{totalBags.toLocaleString()} <span className="text-xs">Bags</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Bill of Lading Total</p>
                    <p className="text-4xl font-black text-white tracking-tighter tabular-nums">PKR {totalAmount.toLocaleString()}</p>
                  </div>
                </div>

                <button 
                  onClick={handleSubmit}
                  disabled={bookingItems.length === 0}
                  className={`w-full py-7 text-white font-black text-xl uppercase tracking-[0.2em] rounded-[2.5rem] shadow-2xl transition-all active:scale-95 ${bookingItems.length === 0 ? 'bg-slate-900 text-slate-700 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/40'}`}
                >
                  AUTHORIZE BOOKINGS
                </button>
              </div>
           </section>
        </div>
      </div>
    </div>
  );
};

export default CustomerBookingView;
