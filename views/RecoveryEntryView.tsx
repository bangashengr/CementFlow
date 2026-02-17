
import React, { useState } from 'react';
import { Recovery, PaymentStatus } from '../types';

interface RecoveryEntryViewProps {
  recovery: Recovery | null;
  onClose: () => void;
  onSave: (data: { 
    id: string, 
    amount: number, 
    mode: 'Cash' | 'Online' | 'Cheque', 
    proof: string | null, 
    transactionId?: string, 
    chequeNo?: string, 
    bankName?: string 
  }) => void;
}

const RecoveryEntryView: React.FC<RecoveryEntryViewProps> = ({ recovery, onClose, onSave }) => {
  const [payMode, setPayMode] = useState<'Cash' | 'Online' | 'Cheque'>('Cash');
  const [amount, setAmount] = useState(0);
  const [proof, setProof] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');

  if (!recovery) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProof(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: recovery.id,
      amount,
      mode: payMode,
      proof,
      transactionId: payMode === 'Online' ? transactionId : undefined,
      chequeNo: payMode === 'Cheque' ? chequeNo : undefined,
      bankName: payMode === 'Cheque' ? bankName : undefined
    });
  };

  return (
    <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-8 duration-500 pb-20">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Recovery Visit Entry</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Updating Financial Exposure Ledger</p>
        </div>
        <button onClick={onClose} className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-900 transition-all">✕</button>
      </header>

      <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-slate-900 p-10 text-white flex justify-between items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-8xl pointer-events-none">💸</div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Customer Account</p>
            <h2 className="text-3xl font-black tracking-tighter">{recovery.customerName}</h2>
          </div>
          <div className="text-right relative z-10">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Outstanding</p>
            <p className="text-3xl font-black tracking-tighter text-blue-400">PKR {recovery.amount.toLocaleString()}</p>
          </div>
        </div>

        <form className="p-10 space-y-8" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visit Date</label>
              <input type="date" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl outline-none font-bold" defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Collected Amount</label>
              <input 
                type="number" 
                required
                value={amount || ''}
                onChange={e => setAmount(Math.min(recovery.amount, Number(e.target.value)))}
                className="w-full bg-slate-50 border-2 border-blue-100 p-5 rounded-2xl outline-none font-black text-2xl text-blue-600 focus:border-blue-500 text-center" 
                placeholder="0.00" 
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-center">Payment Instrument Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {['Cash', 'Online', 'Cheque'].map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => { setPayMode(mode as any); setProof(null); }}
                  className={`
                    py-5 rounded-2xl border-2 font-black transition-all uppercase tracking-widest text-[10px]
                    ${payMode === mode ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-xl' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'}
                  `}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {(payMode === 'Online' || payMode === 'Cheque') && (
            <div className="space-y-6 animate-in slide-in-from-top-4">
               {payMode === 'Online' && (
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction / Ref ID</label>
                     <input 
                       type="text" 
                       value={transactionId}
                       onChange={e => setTransactionId(e.target.value)}
                       className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-bold outline-none focus:border-blue-500" 
                       placeholder="e.g. TRX-9921"
                     />
                  </div>
               )}

               {payMode === 'Cheque' && (
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bank Name</label>
                        <input 
                          type="text" 
                          value={bankName}
                          onChange={e => setBankName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-bold outline-none focus:border-blue-500" 
                          placeholder="e.g. Meezan Bank"
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cheque Number</label>
                        <input 
                          type="text" 
                          value={chequeNo}
                          onChange={e => setChequeNo(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-bold outline-none focus:border-blue-500" 
                          placeholder="e.g. 001239"
                        />
                     </div>
                  </div>
               )}

               <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Upload {payMode} Image (Required for Verification)</label>
                  <div className={`relative border-2 border-dashed rounded-3xl p-8 text-center transition-all ${proof ? 'border-green-500 bg-green-500/10' : 'border-slate-100 hover:border-blue-500'}`}>
                    {proof ? (
                       <div className="space-y-3">
                          <img src={proof} className="w-full h-48 object-cover rounded-2xl shadow-2xl mx-auto" alt="Proof" />
                          <button type="button" onClick={() => setProof(null)} className="text-[10px] font-black text-red-500 uppercase tracking-widest underline">Change Photo</button>
                       </div>
                    ) : (
                       <div className="py-6">
                          <span className="text-4xl mb-4 block">📸</span>
                          <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select {payMode === 'Cheque' ? 'Cheque Photo' : 'Payment Receipt'}</p>
                       </div>
                    )}
                  </div>
               </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Remarks / Recovery Summary</label>
            <textarea rows={3} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl outline-none font-medium focus:border-blue-500" placeholder="Details of the conversation or visit..." />
          </div>

          <div className="flex gap-4 pt-6">
            <button 
              type="submit" 
              disabled={amount === 0 || ((payMode === 'Online' || payMode === 'Cheque') && !proof)}
              className={`flex-1 py-6 font-black text-lg uppercase tracking-[0.2em] rounded-[2rem] shadow-2xl transition-all active:scale-95 ${amount === 0 || ((payMode === 'Online' || payMode === 'Cheque') && !proof) ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700 shadow-green-500/20'}`}
            >
              SAVE RECOVERY
            </button>
            <button type="button" onClick={onClose} className="px-10 py-6 bg-slate-100 text-slate-500 font-black rounded-[2rem] hover:bg-slate-200 transition-all uppercase tracking-widest text-xs">
              CANCEL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecoveryEntryView;
