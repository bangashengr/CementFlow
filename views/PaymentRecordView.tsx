
import React, { useState } from 'react';
import { CustomerBooking, PaymentStatus } from '../types';

interface PaymentRecordViewProps {
  booking: CustomerBooking | null;
  onSave: (paymentData: { 
    amount: number, 
    mode: string, 
    proof: string | null, 
    status: PaymentStatus,
    transactionId?: string,
    chequeNo?: string,
    bankName?: string
  }) => void;
}

const PaymentRecordView: React.FC<PaymentRecordViewProps> = ({ booking, onSave }) => {
  const [paid, setPaid] = useState(0);
  const [mode, setMode] = useState<'COD' | 'Online' | 'Cheque' | 'Credit'>(booking?.paymentMode || 'COD');
  const [proof, setProof] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');

  if (!booking) return null;

  const totalBill = booking.deliveredBags * booking.ratePerBag;
  const outstanding = totalBill - paid;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProof(URL.createObjectURL(file));
    }
  };

  const handleProcess = () => {
    let finalStatus: PaymentStatus = 'PAID';
    if (mode === 'Online' || mode === 'Cheque') {
      finalStatus = 'AWAITING_VERIFICATION';
    } else if (mode === 'COD') {
       finalStatus = 'COD_PENDING';
    } else if (mode === 'Credit') {
       finalStatus = 'UNPAID';
    }

    onSave({
      amount: paid,
      mode,
      proof,
      status: finalStatus,
      transactionId: mode === 'Online' ? transactionId : undefined,
      chequeNo: mode === 'Cheque' ? chequeNo : undefined,
      bankName: mode === 'Cheque' ? bankName : undefined
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="text-center">
        <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Payment Logging & Record</h1>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">Closing Order #{booking.id} Settlement</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-10 space-y-10">
            <div className="bg-slate-900 rounded-3xl p-8 grid grid-cols-2 gap-8 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">💰</div>
               <div>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Items Delivered</p>
                 <p className="text-2xl font-black">{booking.deliveredBags} <span className="text-sm">Bags</span></p>
               </div>
               <div className="text-right">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Amount Collectible</p>
                 <p className="text-2xl font-black text-blue-400">PKR {totalBill.toLocaleString()}</p>
               </div>
            </div>

            <div className="space-y-6">
               <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Promised Mode (Audit)</label>
                    <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 uppercase">Promised: {booking.paymentMode}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {['COD', 'Online', 'Cheque', 'Credit'].map(m => (
                      <button
                        key={m}
                        onClick={() => setMode(m as any)}
                        className={`py-4 rounded-2xl font-black text-[9px] uppercase transition-all border-2 ${mode === m ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-lg' : 'border-slate-50 bg-slate-50 text-slate-400'}`}
                      >
                        {m} Settlement
                      </button>
                    ))}
                  </div>
               </div>

               {mode !== 'Credit' && (
                 <div className="space-y-2 animate-in fade-in">
                    <label className="text-sm font-black text-slate-700 uppercase tracking-widest block text-center">Amount Received Now</label>
                    <input 
                      type="number" 
                      value={paid || ''}
                      onChange={e => setPaid(Math.min(totalBill, Number(e.target.value)))}
                      className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-2xl text-4xl font-black text-green-600 outline-none focus:border-green-500 text-center"
                      placeholder="0"
                    />
                 </div>
               )}

               {mode === 'Online' && (
                 <div className="space-y-4 animate-in slide-in-from-top-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bank Reference / Transaction ID</label>
                    <input 
                      type="text"
                      value={transactionId}
                      onChange={e => setTransactionId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-bold outline-none focus:border-blue-500"
                      placeholder="e.g. TRX-998122"
                    />
                 </div>
               )}

               {mode === 'Cheque' && (
                 <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bank Name</label>
                       <input 
                        type="text"
                        value={bankName}
                        onChange={e => setBankName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-bold outline-none"
                        placeholder="e.g. MCB"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cheque Number</label>
                       <input 
                        type="text"
                        value={chequeNo}
                        onChange={e => setChequeNo(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-bold outline-none"
                        placeholder="00123"
                       />
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl space-y-8 flex flex-col h-full">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/10 pb-4">Revenue Compliance Audit</h2>
            
            <div className="flex-1">
              {(mode === 'Online' || mode === 'Cheque') && (
                <div className="space-y-6 animate-in slide-in-from-top-4">
                  <div className="bg-blue-600/10 border border-blue-600/20 p-6 rounded-3xl">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Instrument Proof Required</p>
                    <p className="text-[9px] text-slate-400 leading-relaxed font-bold uppercase">
                      Auditors require a visual of the transfer receipt or original cheque to verify and clear the account.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Capture Instrument</label>
                    <div className={`relative border-2 border-dashed rounded-3xl p-6 text-center transition-all ${proof ? 'border-green-500 bg-green-500/10' : 'border-white/10 hover:border-blue-500'}`}>
                      {proof ? (
                        <div className="space-y-3">
                          <img src={proof} className="w-full h-32 object-cover rounded-xl shadow-lg" alt="Proof" />
                          <button onClick={() => setProof(null)} className="text-[10px] font-black text-red-400 uppercase tracking-widest underline">Remove Instrument</button>
                        </div>
                      ) : (
                        <div className="py-6">
                          <p className="text-3xl mb-2">📷</p>
                          <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Upload Snapshot</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {mode === 'Credit' && (
                <div className="py-12 space-y-6 animate-in slide-in-from-top-4">
                   <div className="p-6 bg-red-600/10 border border-red-600/20 rounded-3xl">
                      <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-2">Credit Ledger Entry</p>
                      <p className="text-[9px] text-slate-400 leading-relaxed font-black uppercase">
                        This order will be added to the customer's credit watchlist. Tracking for Aging Buckets (15/30/60 Days) starts now.
                      </p>
                   </div>
                   <p className="text-center text-4xl">🧾</p>
                </div>
              )}

              {mode === 'COD' && (
                <div className="py-20 text-center opacity-30 animate-in fade-in">
                   <p className="text-5xl mb-4">🏠</p>
                   <p className="text-[10px] font-black uppercase tracking-widest">Doorstep Cash Collection</p>
                   <p className="text-[9px] mt-2">Awaiting collector's physical deposit</p>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-white/5">
               <div className="flex justify-between items-center mb-6">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Final Status</p>
                 <span className="text-xs font-black uppercase tracking-widest text-blue-400">
                    {mode === 'Online' || mode === 'Cheque' ? 'AWAITING_VERIFICATION' : mode === 'COD' ? 'COD_PENDING' : 'UNPAID_CREDIT'}
                 </span>
               </div>
               <button 
                onClick={handleProcess}
                disabled={(mode === 'Online' || mode === 'Cheque') && !proof}
                className={`w-full py-6 font-black text-lg uppercase tracking-[0.2em] rounded-3xl shadow-2xl transition-all active:scale-95 ${(mode === 'Online' || mode === 'Cheque') && !proof ? 'bg-slate-800 text-slate-600' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                SUBMIT FOR AUDIT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentRecordView;
