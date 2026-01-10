
import React, { useState, useMemo, useEffect } from 'react';
import { Parcel } from '../types';
import { MapPin, Phone, User, DollarSign, Weight, FileText, Repeat, Send, RefreshCcw, Info, AlertCircle } from 'lucide-react';

interface ParcelFormProps {
  initialParcel?: Parcel;
  onSubmit: (parcel: Omit<Parcel, 'status' | 'createdAt' | 'trackingHistory'>) => void;
  isModal?: boolean;
  t: any;
}

const ParcelForm: React.FC<ParcelFormProps> = ({ initialParcel, onSubmit, isModal = false, t }) => {
  const generateId = () => "EKS-" + Math.floor(100000 + Math.random() * 900000);

  const [formData, setFormData] = useState({
    id: '',
    customerName: '',
    phone: '',
    address: '',
    amount: '',
    exchange: 'No' as 'Yes' | 'No',
    weight: '1',
    note: ''
  });

  useEffect(() => {
    if (initialParcel) {
      setFormData({
        id: initialParcel.id,
        customerName: initialParcel.customerName,
        phone: initialParcel.phone,
        address: initialParcel.address,
        amount: initialParcel.amount.toString(),
        exchange: initialParcel.exchange,
        weight: initialParcel.weight,
        note: initialParcel.note
      });
    } else {
      setFormData(prev => ({ ...prev, id: generateId() }));
    }
  }, [initialParcel]);

  const billing = useMemo(() => {
    const amount = parseFloat(formData.amount) || 0;
    const weight = parseFloat(formData.weight) || 1;
    
    // Delivery Charge Logic: 80 for first 1kg, 20 for each additional kg
    const deliveryCharge = 80 + Math.max(0, Math.ceil(weight - 1)) * 20;
    
    // COD Charge Logic: 1% of condition amount
    const codCharge = amount * 0.01;
    
    const totalCharge = deliveryCharge + codCharge;
    const netReceivable = amount > 0 ? amount - totalCharge : 0;
    
    return { deliveryCharge, codCharge, totalCharge, netReceivable, weight };
  }, [formData.amount, formData.weight]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.phone || !formData.amount) return;
    
    onSubmit({ 
      ...formData, 
      amount: parseFloat(formData.amount) 
    });
  };

  const isRtl = document.documentElement.dir === 'rtl';

  return (
    <div className={`${isModal ? 'p-6 sm:p-10' : 'bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 animate-fade-in'}`}>
      <div className="flex items-center gap-3 mb-10">
         <div className="bg-[#00a651] p-2.5 rounded-2xl text-white shadow-lg shadow-emerald-100">
            {initialParcel ? <RefreshCcw size={24} /> : <FileText size={24} />}
         </div>
         <h2 className="text-2xl font-black text-gray-900 tracking-tight">
            {initialParcel ? t.edit_order : t.add_order}
         </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <input type="hidden" value={formData.id} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">{t.customer_name}</label>
            <div className="relative group">
              <User className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#00a651] transition-colors`} size={18} />
              <input 
                type="text" 
                required
                value={formData.customerName} 
                onChange={e => setFormData({ ...formData, customerName: e.target.value })} 
                className={`w-full ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 transition-all font-bold text-gray-900`} 
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">{t.mobile_number}</label>
            <div className="relative group">
              <Phone className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#00a651] transition-colors`} size={18} />
              <input 
                type="tel" 
                required
                value={formData.phone} 
                onChange={e => setFormData({ ...formData, phone: e.target.value })} 
                className={`w-full ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 transition-all font-bold text-gray-900`} 
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">{t.address}</label>
          <div className="relative group">
            <MapPin className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-4 text-gray-400 group-focus-within:text-[#00a651] transition-colors`} size={18} />
            <textarea 
              required
              value={formData.address} 
              onChange={e => setFormData({ ...formData, address: e.target.value })} 
              className={`w-full ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 transition-all font-bold text-gray-900`} 
              rows={2} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">{t.amount}</label>
            <div className="relative group">
              <DollarSign className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#00a651] transition-colors`} size={18} />
              <input 
                type="number" 
                required
                value={formData.amount} 
                onChange={e => setFormData({ ...formData, amount: e.target.value })} 
                className={`w-full ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black text-[#00a651] focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 transition-all`} 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">{t.weight}</label>
            <div className="relative group">
              <Weight className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#00a651] transition-colors`} size={18} />
              <input 
                type="number" 
                step="0.1" 
                min="0.1"
                value={formData.weight} 
                onChange={e => setFormData({ ...formData, weight: e.target.value })} 
                className={`w-full ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-gray-900 focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 transition-all`} 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Exchange Parcel?</label>
            <div className="relative group">
              <Repeat className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#00a651] transition-colors`} size={18} />
              <select 
                value={formData.exchange}
                onChange={e => setFormData({ ...formData, exchange: e.target.value as 'Yes' | 'No' })}
                className={`w-full appearance-none ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-gray-900 focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 transition-all`}
              >
                <option value="No">No (Normal)</option>
                <option value="Yes">Yes (Exchange)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group border border-gray-800">
          <div className="absolute -right-10 -bottom-10 opacity-10 group-hover:scale-125 transition-transform duration-700">
             <Info size={180} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6 opacity-60">
                <AlertCircle size={14} className="text-[#00a651]" />
                <h3 className="font-black text-[10px] uppercase tracking-[0.2em]">Financial Breakdown (EKS Pricing Rule)</h3>
            </div>
            
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
               <div className="space-y-1">
                  <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">Net Receivable Amount</span>
                  <p className="text-5xl font-black tracking-tighter text-[#00a651]">৳{billing.netReceivable.toFixed(2)}</p>
                  <p className="text-[10px] text-gray-500 font-bold mt-2">Condition (৳{formData.amount || 0}) - Charges (৳{billing.totalCharge.toFixed(2)})</p>
               </div>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full lg:w-auto">
                  <div className="bg-white/5 p-5 rounded-3xl border border-white/10 backdrop-blur-sm min-w-[200px]">
                     <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Delivery Charge</p>
                     <div className="flex items-center justify-between">
                        <span className="text-xl font-black text-rose-400">৳{billing.deliveryCharge}</span>
                        <span className="text-[9px] font-bold text-gray-500 bg-white/5 px-2 py-1 rounded-lg">Rule: 80+(20/kg)</span>
                     </div>
                  </div>
                  <div className="bg-white/5 p-5 rounded-3xl border border-white/10 backdrop-blur-sm min-w-[200px]">
                     <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">COD Charge (1%)</p>
                     <div className="flex items-center justify-between">
                        <span className="text-xl font-black text-rose-400">৳{billing.codCharge.toFixed(2)}</span>
                        <span className="text-[9px] font-bold text-gray-500 bg-white/5 px-2 py-1 rounded-lg">Condition 1%</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        <button type="submit" className="w-full bg-[#00a651] text-white font-black py-6 rounded-[2rem] flex items-center justify-center space-x-3 rtl:space-x-reverse hover:bg-[#008d44] transition-all active:scale-95 shadow-2xl shadow-emerald-100">
          {initialParcel ? <RefreshCcw size={20} /> : <Send size={20} />}
          <span className="text-lg tracking-tight">{initialParcel ? t.update_order : t.submit}</span>
        </button>
      </form>
    </div>
  );
};

export default ParcelForm;
