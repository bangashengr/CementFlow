
import React, { useState } from 'react';
import { Customer } from '../types';

interface CustomerManagementViewProps {
  customers: Customer[];
  onAdd: (customer: Customer) => void;
}

const CustomerManagementView: React.FC<CustomerManagementViewProps> = ({ customers, onAdd }) => {
  const [activeTab, setActiveTab] = useState<'LIST' | 'ADD'>('LIST');
  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    contactPerson: '',
    contactNo: '',
    address: '',
    type: 'Dealer',
    creditDays: 30,
    creditLimit: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `c-${Date.now()}`,
      name: formData.name || '',
      contactPerson: formData.contactPerson || '',
      contactNo: formData.contactNo || '',
      address: formData.address || '',
      type: (formData.type as any) || 'Dealer',
      creditLimit: formData.creditLimit || 0,
      creditDays: formData.creditDays || 30,
      currentBalance: 0
    });
    setFormData({ name: '', contactPerson: '', contactNo: '', address: '', type: 'Dealer', creditDays: 30, creditLimit: 0 });
    setActiveTab('LIST');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Customer Management</h1>
          <p className="text-slate-500 font-medium tracking-wide">Manage dealers, direct sites, and corporate clients</p>
        </div>
        <div className="flex bg-slate-200 p-1 rounded-2xl w-fit">
          <button 
            onClick={() => setActiveTab('LIST')}
            className={`px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'LIST' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Customer List
          </button>
          <button 
            onClick={() => setActiveTab('ADD')}
            className={`px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'ADD' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            New Profile
          </button>
        </div>
      </header>

      {activeTab === 'LIST' ? (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-white">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Business Name</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Limit / Bal</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Terms</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Contact</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-6">
                    <p className="font-black text-lg text-slate-900">{c.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{c.type}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-black text-slate-900">PKR {c.creditLimit.toLocaleString()}</p>
                    <p className={`text-[10px] font-black ${c.currentBalance > c.creditLimit ? 'text-red-600 animate-pulse' : 'text-slate-400'}`}>Bal: {c.currentBalance.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg font-black text-[10px] uppercase tracking-widest">
                      {c.creditDays} Days
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-800">{c.contactPerson}</p>
                    <p className="text-xs text-slate-500">{c.contactNo}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="text-blue-600 font-bold text-xs uppercase tracking-widest hover:underline">Profile</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-8 animate-in slide-in-from-bottom-6">
           <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Business Entity Name</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="e.g. Pak Construction Co" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Credit Limit (PKR)</label>
                    <input type="number" value={formData.creditLimit} onChange={e => setFormData({...formData, creditLimit: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold" placeholder="5000000" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Allowed Credit Days</label>
                    <input type="number" value={formData.creditDays} onChange={e => setFormData({...formData, creditDays: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold" placeholder="30" />
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Office / Site Address</label>
                <textarea required rows={2} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="Full location details..." />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Person</label>
                  <input type="text" value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="Manager Name" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone Number</label>
                  <input type="text" required value={formData.contactNo} onChange={e => setFormData({...formData, contactNo: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="0300-0000000" />
                </div>
              </div>

              <button type="submit" className="w-full py-6 bg-slate-950 text-white font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-95 mt-4">
                CREATE CUSTOMER PROFILE
              </button>
           </form>
        </div>
      )}
    </div>
  );
};

export default CustomerManagementView;
