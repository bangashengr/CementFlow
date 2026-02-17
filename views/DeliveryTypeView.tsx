
import React from 'react';

interface DeliveryTypeViewProps {
  onSelect: () => void;
}

const DeliveryTypeView: React.FC<DeliveryTypeViewProps> = ({ onSelect }) => {
  const options = [
    { id: 'qutbal', title: 'Cross Dock – Qutbal', desc: 'Temporary storage and distribution hub', icon: '📍', color: 'bg-blue-600' },
    { id: 'spot', title: 'Spot Sale (Permit)', desc: 'Immediate onsite sales to retail buyers', icon: '🏗', color: 'bg-green-600' },
    { id: 'direct', title: 'Direct Big Client', desc: 'Bulk delivery to corporate construction sites', icon: '🏭', color: 'bg-orange-600' },
  ];

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black tracking-tight mb-2">Select Delivery Type</h1>
        <p className="text-slate-500 text-lg">Where is the stock being dispatched to?</p>
      </div>

      <div className="space-y-6">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={onSelect}
            className="w-full group relative flex items-center gap-6 p-8 bg-white rounded-3xl border-2 border-slate-100 hover:border-blue-600 hover:shadow-2xl transition-all text-left"
          >
            <div className={`w-20 h-20 ${opt.color} rounded-2xl flex items-center justify-center text-4xl text-white shadow-xl group-hover:scale-110 transition-transform`}>
              {opt.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{opt.title}</h3>
              <p className="text-slate-500 font-medium">{opt.desc}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default DeliveryTypeView;
