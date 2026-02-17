
import React, { useState } from 'react';
import { Truck, TruckType } from '../types';

interface TruckManagementViewProps {
  trucks: Truck[];
  onAdd: (truck: Truck) => void;
}

const TruckManagementView: React.FC<TruckManagementViewProps> = ({ trucks, onAdd }) => {
  const [activeTab, setActiveTab] = useState<'LIST' | 'ADD'>('LIST');
  const [formData, setFormData] = useState<Partial<Truck>>({
    type: 'Self',
    number: '',
    driverName: '',
    driverContact: '',
    capacity: 600 // Adjusted default
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `t-${Date.now()}`,
      number: (formData.number || '').toUpperCase(),
      type: formData.type as TruckType,
      capacity: Number(formData.capacity) || 600,
      bags: 0,
      bookingIds: [],
      destinations: [],
      customerNames: [],
      bagsPerBooking: [],
      brands: [],
      status: 'Idle',
      driverName: formData.driverName,
      driverContact: formData.driverContact
    });
    setFormData({ type: 'Self', number: '', driverName: '', driverContact: '', capacity: 600 });
    setActiveTab('LIST');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Fleet Infrastructure</h1>
          <p className="text-slate-500 font-medium tracking-wide">Registered Carriers & Fulfillment Units</p>
        </div>
        <div className="flex bg-slate-200 p-1 rounded-2xl w-fit shadow-inner">
          <button 
            onClick={() => setActiveTab('LIST')}
            className={`px-8 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'LIST' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Registered Fleet
          </button>
          <button 
            onClick={() => setActiveTab('ADD')}
            className={`px-8 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'ADD' ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            New Registration
          </button>
        </div>
      </header>

      {activeTab === 'LIST' ? (
        <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-950 text-white">
              <tr>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Truck No</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Classification</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Bags Limit</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trucks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-8 font-black text-2xl text-slate-900 tracking-tight uppercase">{t.number}</td>
                  <td className="px-8 py-8">
                    <span className={`px-4 py-1.5 rounded-xl font-black text-[10px] uppercase border ${t.capacity >= 1200 ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                      {t.capacity >= 1200 ? 'PRIMARY FACTORY' : 'DELIVERY FLEET'}
                    </span>
                  </td>
                  <td className="px-8 py-8 text-center">
                    <p className="font-black text-xl text-slate-800 tracking-tighter italic">{t.capacity}</p>
                  </td>
                  <td className="px-8 py-8">
                    <span className={`px-4 py-1.5 rounded-full font-black text-[10px] uppercase border ${t.status === 'Idle' ? 'bg-slate-50 text-slate-400 border-slate-100' : 'bg-green-50 text-green-700 border-green-100 animate-pulse'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-8 py-8 text-right">
                    <button className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em] hover:underline">Manage Account</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-[3rem] border border-slate-200 shadow-2xl p-12 space-y-10 animate-in slide-in-from-bottom-8">
           <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fleet Class</label>
                  <select 
                    value={formData.capacity} 
                    onChange={e => setFormData({...formData, capacity: Number(e.target.value)})}
                    className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl font-black text-xl outline-none focus:border-blue-500"
                  >
                    <option value={600}>Delivery (600 Bags)</option>
                    <option value={1200}>Factory (1200 Bags)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Number</label>
                  <input 
                    type="text" required value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl font-black text-2xl uppercase tracking-[0.2em] outline-none focus:border-blue-500 text-center" 
                    placeholder="LEA-0000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Name</label>
                  <input type="text" value={formData.driverName} onChange={e => setFormData({...formData, driverName: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Phone</label>
                  <input type="text" value={formData.driverContact} onChange={e => setFormData({...formData, driverContact: e.target.value})} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold" />
                </div>
              </div>

              <button type="submit" className="w-full py-6 bg-slate-950 text-white font-black text-lg uppercase tracking-[0.2em] rounded-[2rem] shadow-2xl hover:bg-blue-600 transition-all active:scale-95">
                REGISTER LOGISTICS UNIT
              </button>
           </form>
        </div>
      )}
    </div>
  );
};

export default TruckManagementView;
