
import React, { useState } from 'react';
import { Truck, Customer, LogEntry, TruckType, CustomerBooking, Recovery } from '../types';

interface ManagementHubViewProps {
  trucks: Truck[];
  customers: Customer[];
  logs: LogEntry[];
  bookings: CustomerBooking[];
  recoveries: Recovery[];
  onAddTruck: (truck: Truck) => void;
  onUpdateTruck: (truck: Truck) => void;
  onAddCustomer: (customer: Customer) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onApprovePayment: (type: 'BOOKING' | 'RECOVERY', id: string, action: 'APPROVE' | 'REJECT') => void;
  onReset: () => void;
}

const ManagementHubView: React.FC<ManagementHubViewProps> = ({ 
  trucks, 
  customers, 
  logs, 
  bookings, 
  recoveries, 
  onAddTruck, 
  onUpdateTruck,
  onAddCustomer, 
  onUpdateCustomer,
  onApprovePayment,
  onReset
}) => {
  const [activeTab, setActiveTab] = useState<'TRUCKS' | 'CUSTOMERS' | 'HISTORY' | 'APPROVALS' | 'MAINTENANCE'>('TRUCKS');
  const [subTab, setSubTab] = useState<'LIST' | 'ADD'>('LIST');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states - Requirement: Adjust values to 600 and 1200
  const [truckForm, setTruckForm] = useState<Partial<Truck>>({ type: 'Self', number: '', driverName: '', driverContact: '', capacity: 600 });
  const [custForm, setCustForm] = useState<Partial<Customer>>({ name: '', type: 'Dealer', address: '', contactPerson: '', contactNo: '', creditLimit: 5000000, creditDays: 30 });

  const pendingApprovals = bookings.filter(b => b.paymentStatus === 'AWAITING_VERIFICATION');
  const pendingRecoveries = recoveries.filter(r => r.status === 'AWAITING_VERIFICATION');

  const startEditTruck = (t: Truck) => {
    setTruckForm(t);
    setEditingId(t.id);
    setSubTab('ADD');
  };

  const startEditCustomer = (c: Customer) => {
    setCustForm(c);
    setEditingId(c.id);
    setSubTab('ADD');
  };

  const resetForms = () => {
    setEditingId(null);
    setTruckForm({ type: 'Self', number: '', driverName: '', driverContact: '', capacity: 600 });
    setCustForm({ name: '', type: 'Dealer', address: '', contactPerson: '', contactNo: '', creditLimit: 5000000, creditDays: 30 });
  };

  const handleTruckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!truckForm.number) return;
    
    const truckData: Truck = {
      ...((editingId ? trucks.find(t => t.id === editingId) : {}) as Truck),
      id: editingId || `t-${Date.now()}`,
      number: (truckForm.number || '').toUpperCase(),
      type: truckForm.type as TruckType,
      capacity: Number(truckForm.capacity) || 600,
      bags: truckForm.bags || 0,
      bookingIds: truckForm.bookingIds || [],
      destinations: truckForm.destinations || [],
      customerNames: truckForm.customerNames || [],
      bagsPerBooking: truckForm.bagsPerBooking || [],
      brands: truckForm.brands || [],
      status: truckForm.status || 'Idle',
      driverName: truckForm.driverName,
      driverContact: truckForm.driverContact
    };

    if (editingId) onUpdateTruck(truckData);
    else onAddTruck(truckData);
    
    resetForms();
    setSubTab('LIST');
  };

  const handleCustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custForm.name) return;
    
    const custData: Customer = {
      ...((editingId ? customers.find(c => c.id === editingId) : {}) as Customer),
      id: editingId || `c-${Date.now()}`,
      name: custForm.name || '',
      type: custForm.type as any,
      address: custForm.address || '',
      contactPerson: custForm.contactPerson || '',
      contactNo: custForm.contactNo || '',
      creditLimit: Number(custForm.creditLimit) || 0,
      creditDays: Number(custForm.creditDays) || 30,
      currentBalance: custForm.currentBalance || 0
    };

    if (editingId) onUpdateCustomer(custData);
    else onAddCustomer(custData);
    
    resetForms();
    setSubTab('LIST');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase tracking-tighter">Infrastructure Hub</h1>
          <p className="text-slate-500 font-medium tracking-wide italic">Fleet Management & Customer Financial Oversight</p>
        </div>
        <div className="flex bg-slate-200 p-1 rounded-2xl w-fit flex-wrap gap-1">
          {['TRUCKS', 'CUSTOMERS', 'HISTORY', 'APPROVALS', 'MAINTENANCE'].map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab as any); setSubTab('LIST'); resetForms(); }}
              className={`px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-slate-950 text-white shadow-xl' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {tab}
              {tab === 'APPROVALS' && (pendingApprovals.length + pendingRecoveries.length) > 0 && (
                <span className="ml-2 bg-red-500 text-white px-2 py-0.5 rounded-full text-[8px]">{pendingApprovals.length + pendingRecoveries.length}</span>
              )}
            </button>
          ))}
        </div>
      </header>

      {(activeTab === 'TRUCKS' || activeTab === 'CUSTOMERS') && (
        <div className="flex gap-4">
          <button 
            onClick={() => { setSubTab('LIST'); resetForms(); }}
            className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${subTab === 'LIST' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
          >
            View Registered {activeTab === 'TRUCKS' ? 'Fleet' : 'Accounts'}
          </button>
          <button 
            onClick={() => setSubTab('ADD')}
            className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${subTab === 'ADD' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
          >
            {editingId ? 'Edit Record' : `+ Register New ${activeTab === 'TRUCKS' ? 'Truck' : 'Customer'}`}
          </button>
        </div>
      )}

      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden min-h-[500px]">
        {activeTab === 'MAINTENANCE' && (
           <div className="p-20 flex flex-col items-center justify-center text-center space-y-8 animate-in zoom-in-95">
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-5xl mb-4">⚠️</div>
              <div>
                 <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">System Danger Zone</h2>
                 <p className="text-slate-500 max-w-md mx-auto mt-4 font-medium italic">Performing a reset will permanently delete all records, logs, and configuration. This is intended for end-of-year cleanup or clearing test data.</p>
              </div>
              <button 
                onClick={onReset}
                className="px-12 py-6 bg-red-600 text-white font-black text-xl uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-red-700 active:scale-95 transition-all"
              >
                FACTORY RESET SYSTEM
              </button>
              <p className="text-[10px] font-black text-red-400 uppercase tracking-widest">This action will clear all local storage data</p>
           </div>
        )}

        {activeTab === 'APPROVALS' && (
          <div className="space-y-8 animate-in slide-in-from-right-6 duration-500 p-8">
             <section className="space-y-4">
                <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3">
                   <span className="w-10 h-0.5 bg-blue-600 rounded-full"></span>
                   Audit Queue: Order Receipts
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {pendingApprovals.map(b => (
                     <div key={b.id} className="bg-slate-50 rounded-[2.5rem] border border-slate-100 overflow-hidden flex flex-col group hover:border-blue-500 transition-all">
                        <div className="p-8 space-y-4 flex-1">
                           <div className="flex justify-between items-center">
                              <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest">{b.paymentMode}</span>
                              <span className="text-[10px] font-black text-slate-400 uppercase">#{b.id}</span>
                           </div>
                           <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{b.name}</h3>
                           <p className="text-xl font-black text-blue-700 tracking-tighter">PKR {(b.deliveredBags * b.ratePerBag).toLocaleString()}</p>
                        </div>
                        <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
                           <button onClick={() => onApprovePayment('BOOKING', b.id, 'APPROVE')} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg">Verify</button>
                           <button onClick={() => onApprovePayment('BOOKING', b.id, 'REJECT')} className="px-6 py-3 bg-red-100 text-red-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-200 transition-all">Reject</button>
                        </div>
                     </div>
                   ))}
                </div>
             </section>
          </div>
        )}

        {activeTab === 'TRUCKS' && (
          subTab === 'LIST' ? (
            <div className="animate-in slide-in-from-left-4 duration-300">
              <table className="w-full text-left">
                <thead className="bg-slate-950 text-white">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Truck Info</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Classification</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Bags Limit</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Driver</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trucks.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 transition-all group">
                      <td className="px-8 py-8">
                        <p className="font-black text-2xl text-slate-900 tracking-tight uppercase">{t.number}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {t.id}</p>
                      </td>
                      <td className="px-8 py-8">
                        <span className={`px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest border ${t.capacity >= 1200 ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                           {t.capacity >= 1200 ? 'PRIMARY FACTORY LIFT' : 'SECONDARY DELIVERY UNIT'}
                        </span>
                      </td>
                      <td className="px-8 py-8 text-center font-black text-slate-900 text-xl tracking-tighter italic tabular-nums">{t.capacity}</td>
                      <td className="px-8 py-8 font-black text-slate-700 text-lg uppercase tracking-tight">{t.driverName || 'Unassigned'}</td>
                      <td className="px-8 py-8 text-right">
                         <button onClick={() => startEditTruck(t)} className="px-4 py-2 bg-slate-900 text-white rounded-lg font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 transition-all">✏️ Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto p-12 animate-in slide-in-from-bottom-8 duration-500">
               <header className="mb-10 text-center">
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">{editingId ? 'Modify Fleet Record' : 'Fleet Registration'}</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-2 italic">{editingId ? 'Update existing asset parameters' : 'Define new vehicle logistics profile'}</p>
               </header>
               <form onSubmit={handleTruckSubmit} className="space-y-8">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Class / Limit</label>
                      <select 
                        value={truckForm.capacity} 
                        onChange={e => setTruckForm({...truckForm, capacity: Number(e.target.value)})} 
                        className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl font-black text-xl outline-none focus:border-blue-500"
                      >
                         <option value={600}>Delivery (600 Bags)</option>
                         <option value={1200}>Factory (1200 Bags)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registration No</label>
                      <input type="text" required value={truckForm.number} onChange={e => setTruckForm({...truckForm, number: e.target.value.toUpperCase()})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-xl uppercase outline-none focus:border-blue-500 tracking-widest" placeholder="ABC-123" />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Name</label>
                      <input type="text" value={truckForm.driverName} onChange={e => setTruckForm({...truckForm, driverName: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Mobile</label>
                      <input type="text" value={truckForm.driverContact} onChange={e => setTruckForm({...truckForm, driverContact: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold" />
                    </div>
                 </div>
                 <button type="submit" className="w-full py-6 bg-slate-950 text-white font-black uppercase tracking-[0.2em] rounded-[2rem] hover:bg-blue-600 transition-all shadow-2xl">
                    {editingId ? 'SAVE CHANGES' : 'REGISTER LOGISTICS ASSET'}
                 </button>
                 {editingId && (
                    <button type="button" onClick={() => { resetForms(); setSubTab('LIST'); }} className="w-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Cancel Editing</button>
                 )}
               </form>
            </div>
          )
        )}
        
        {activeTab === 'CUSTOMERS' && (
           subTab === 'LIST' ? (
            <div className="animate-in slide-in-from-right-4 duration-300">
              <table className="w-full text-left">
                <thead className="bg-slate-950 text-white">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Business Entity</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Ledger</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Credit Days</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-all group">
                      <td className="px-8 py-8">
                         <p className="font-black text-2xl text-slate-900 tracking-tight uppercase">{c.name}</p>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{c.type} • {c.address}</p>
                      </td>
                      <td className="px-8 py-8">
                         <p className={`font-black text-xl tracking-tighter ${c.currentBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>PKR {c.currentBalance.toLocaleString()}</p>
                      </td>
                      <td className="px-8 py-8 text-center">
                         <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-xs text-slate-500">{c.creditDays || 30} Days</span>
                      </td>
                      <td className="px-8 py-8 text-right">
                         <button onClick={() => startEditCustomer(c)} className="px-4 py-2 bg-slate-900 text-white rounded-lg font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 transition-all">✏️ Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
           ) : (
            <div className="max-w-2xl mx-auto p-12 animate-in slide-in-from-bottom-8 duration-500">
               <header className="mb-10 text-center">
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">{editingId ? 'Modify Account Profile' : 'Customer Profiling'}</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-2 italic">{editingId ? 'Update financial limits and terms' : 'Register new business account & credit terms'}</p>
               </header>
               <form onSubmit={handleCustSubmit} className="space-y-8">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Business Legal Name</label>
                    <input type="text" required value={custForm.name} onChange={e => setCustForm({...custForm, name: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-xl outline-none focus:border-blue-500" placeholder="e.g. ABC Traders" />
                 </div>
                 
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Type</label>
                      <select 
                        value={custForm.type} 
                        onChange={e => setCustForm({...custForm, type: e.target.value as any})} 
                        className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold"
                      >
                         <option value="Dealer">Registered Dealer</option>
                         <option value="Client">Corporate Client</option>
                         <option value="Site">Construction Site</option>
                         <option value="EndUser">End User / Retail</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Credit Limit (PKR)</label>
                      <input type="number" value={custForm.creditLimit} onChange={e => setCustForm({...custForm, creditLimit: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-xl outline-none focus:border-blue-500" placeholder="5000000" />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Person</label>
                      <input type="text" value={custForm.contactPerson} onChange={e => setCustForm({...custForm, contactPerson: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold" placeholder="Proprietor Name" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mobile Number</label>
                      <input type="text" value={custForm.contactNo} onChange={e => setCustForm({...custForm, contactNo: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold" placeholder="03xx-xxxxxxx" />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Delivery Address</label>
                    <textarea rows={2} value={custForm.address} onChange={e => setCustForm({...custForm, address: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="Full site address for logistics..." />
                 </div>

                 <button type="submit" className="w-full py-6 bg-slate-950 text-white font-black text-lg uppercase tracking-[0.2em] rounded-[2rem] hover:bg-blue-600 transition-all active:scale-95 mt-4">
                    {editingId ? 'UPDATE ACCOUNT' : 'CREATE CUSTOMER PROFILE'}
                 </button>
                 {editingId && (
                    <button type="button" onClick={() => { resetForms(); setSubTab('LIST'); }} className="w-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">Cancel Editing</button>
                 )}
               </form>
            </div>
           )
        )}
      </div>
    </div>
  );
};

export default ManagementHubView;
