
import React, { useState } from 'react';

const FinanceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Expenses');

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finance & Payments</h1>
          <p className="text-slate-500">Manage daily expenses and supplier payments.</p>
        </div>
      </header>

      <div className="flex gap-2 p-1 bg-slate-200 rounded-2xl w-fit">
        {['Cash', 'Bank', 'Cheques', 'Expenses'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-6 py-2 rounded-xl font-bold transition-all text-sm
              ${activeTab === tab ? 'bg-white text-blue-700 shadow-md' : 'text-slate-500 hover:bg-slate-300'}
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expense Form */}
        <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <h2 className="text-xl font-black mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-red-500 rounded-full"></span>
            RECORD EXPENSE
          </h2>
          <form className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Expense Type</label>
                <select className="w-full border border-slate-200 p-4 rounded-2xl font-bold bg-slate-50 outline-none">
                  <option>Fuel</option>
                  <option>Driver Wages</option>
                  <option>Toll Taxes</option>
                  <option>Maintenance</option>
                  <option>Office Utilities</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Amount</label>
                <input type="number" className="w-full border border-slate-200 p-4 rounded-2xl font-bold text-xl outline-none" placeholder="0.00" />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Paid From</label>
              <div className="flex gap-4">
                <label className="flex-1 flex items-center gap-2 p-4 border border-slate-100 bg-slate-50 rounded-2xl cursor-pointer">
                  <input type="radio" name="paidfrom" />
                  <span className="font-bold">Cash Account</span>
                </label>
                <label className="flex-1 flex items-center gap-2 p-4 border border-slate-100 bg-slate-50 rounded-2xl cursor-pointer">
                  <input type="radio" name="paidfrom" />
                  <span className="font-bold">Bank Account</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Linked Trip (Optional)</label>
              <select className="w-full border border-slate-200 p-4 rounded-2xl font-bold bg-slate-50 outline-none">
                <option>None</option>
                <option>TRP-202 - ABC Traders</option>
                <option>TRP-203 - XYZ Builders</option>
              </select>
            </div>

            <button className="w-full py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 shadow-xl shadow-red-500/20 uppercase tracking-widest transition-all">
              SAVE EXPENSE
            </button>
          </form>
        </section>

        {/* Supplier Payment */}
        <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <h2 className="text-xl font-black mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
            LUCKY CEMENT PAYMENT
          </h2>
          <form className="space-y-6">
            <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 mb-6">
              <p className="text-blue-600 text-xs font-black uppercase tracking-widest mb-1">Current Balance</p>
              <p className="text-3xl font-black text-blue-900">PKR 4,250,000</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Payment Amount</label>
              <input type="number" className="w-full border border-blue-200 p-4 rounded-2xl font-bold text-2xl text-blue-700 outline-none focus:ring-4 focus:ring-blue-100" placeholder="0.00" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Paid From</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-4 border border-slate-100 bg-slate-50 rounded-2xl cursor-pointer">
                    <input type="radio" name="supp-paid" />
                    <span className="font-bold">Cash</span>
                  </label>
                  <label className="flex items-center gap-2 p-4 border border-slate-100 bg-slate-50 rounded-2xl cursor-pointer">
                    <input type="radio" name="supp-paid" />
                    <span className="font-bold">Bank</span>
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Reference No</label>
                <input type="text" className="w-full border border-slate-200 p-4 rounded-2xl font-bold outline-none" placeholder="Trans ID / Slip #" />
              </div>
            </div>

            <button className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-500/20 uppercase tracking-widest transition-all">
              PAY SUPPLIER
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default FinanceView;
