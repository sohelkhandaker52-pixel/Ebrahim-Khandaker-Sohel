
import React, { useState } from 'react';
import { Parcel, UserProfile, TrackingStep } from '../types';
// Added missing Lightbulb import from lucide-react
import { Wallet, Package, Clock, Search, Trash2, MapPin, Phone, CheckCircle, Plus, X, Eye, EyeOff, Calculator, TrendingUp, Truck, Zap, History, BarChart3, RotateCcw, XCircle, ShieldAlert, Ticket, Pencil, AlertTriangle, ChevronDown, Megaphone, Sparkles, User as UserIcon, Calendar, ArrowRight, Building2, Lightbulb } from 'lucide-react';
import ParcelForm from './ParcelForm';

interface DashboardProps {
  user: UserProfile;
  parcels: Parcel[];
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: Parcel['status']) => void;
  onAddParcel: (parcel: Omit<Parcel, 'status' | 'createdAt' | 'trackingHistory'>) => void;
  onUpdateParcel: (parcel: Parcel) => void;
  onNavigate?: (tab: any) => void;
  t: any;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
}

type FilterStatus = Parcel['status'] | 'All';

interface ConfirmConfig {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  confirmText?: string;
  type: 'danger' | 'primary';
}

const Dashboard: React.FC<DashboardProps> = ({ user, parcels, onDelete, onUpdateStatus, onAddParcel, onUpdateParcel, onNavigate, t, searchTerm, setSearchTerm }) => {
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingParcel, setEditingParcel] = useState<Parcel | null>(null);
  const [selectedTrackingParcel, setSelectedTrackingParcel] = useState<Parcel | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<ConfirmConfig>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'primary'
  });

  const stats = [
    { label: t.total_consignment, value: parcels.length, icon: Package, color: 'bg-emerald-500', sub: 'Total Orders' },
    { label: t.pending_orders, value: parcels.filter(p => p.status === 'Pending').length, icon: Clock, color: 'bg-amber-500', sub: 'Action needed' },
    { label: t.successful_delivery, value: parcels.filter(p => p.status === 'Delivered').length, icon: CheckCircle, color: 'bg-[#00a651]', sub: 'Completed' },
    { label: t.payment_received, value: parcels.filter(p => p.status === 'Paid').length, icon: Wallet, color: 'bg-blue-500', sub: 'Paid by admin' },
  ];

  const centralTools = [
    { label: t.add_order, icon: Plus, color: 'bg-emerald-100 text-[#00a651]', tab: 'add', isModal: true },
    { label: t.pickup_request, icon: Truck, color: 'bg-amber-100 text-amber-600', tab: 'pickup' },
    { label: t.advice, icon: Lightbulb, color: 'bg-indigo-100 text-indigo-600', tab: 'advice' },
    { label: t.pickup_drop, icon: MapPin, color: 'bg-blue-100 text-blue-600', tab: 'coverage' },
    { label: t.add_balance, icon: Wallet, color: 'bg-emerald-100 text-[#00a651]', tab: 'topup' },
    { label: t.payment_invoice, icon: History, color: 'bg-cyan-100 text-cyan-600', tab: 'payments' },
    { label: t.summary, icon: BarChart3, color: 'bg-orange-100 text-orange-600', tab: 'summary' },
    { label: t.latest_rtn, icon: RotateCcw, color: 'bg-red-100 text-red-600', tab: 'dashboard' },
    { label: t.cancellation, icon: XCircle, color: 'bg-rose-100 text-rose-600', tab: 'dashboard' },
    { label: t.fraud_check, icon: ShieldAlert, color: 'bg-slate-100 text-slate-600', tab: 'fraud' },
    { label: t.tickets, icon: Ticket, color: 'bg-pink-100 text-pink-600', tab: 'tickets' },
    { label: t.calculator, icon: Calculator, color: 'bg-emerald-50 text-emerald-400', tab: 'dashboard' },
  ];

  const filteredParcels = parcels.filter(p => {
    const matchesStatus = activeFilter === 'All' ? true : p.status === activeFilter;
    const matchesSearch = p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.phone.includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: Parcel['status']) => {
    switch (status) {
      case 'Pending': return 'bg-gray-100 text-gray-600 border-gray-200';
      case 'In Transit': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'Delivered': return 'bg-emerald-100 text-emerald-600 border-emerald-200';
      case 'Returned': return 'bg-rose-100 text-rose-600 border-rose-200';
      case 'Paid': return 'bg-emerald-100 text-[#00a651] border-emerald-200';
      case 'Hold': return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'Partial Delivery': return 'bg-cyan-100 text-cyan-600 border-cyan-200';
      default: return 'bg-gray-100 text-gray-500 border-gray-200';
    }
  };

  const handleEdit = (parcel: Parcel, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmDialog({
      isOpen: true,
      title: document.documentElement.lang === 'bn' ? 'অর্ডার এডিট কনফার্মেশন' : 'Confirm Order Edit',
      message: document.documentElement.lang === 'bn' 
        ? 'আপনি কি এই পার্সেলটি এডিট করতে চান? পরিবর্তনগুলো সেভ না হওয়া পর্যন্ত কার্যকর হবে না।' 
        : 'Are you sure you want to edit this parcel? Changes will not be permanent until you save the form.',
      type: 'primary',
      confirmText: document.documentElement.lang === 'bn' ? 'এডিট করুন' : 'Confirm Edit',
      onConfirm: () => {
        setEditingParcel(parcel);
        setIsModalOpen(true);
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleDeleteRequest = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmDialog({
      isOpen: true,
      title: document.documentElement.lang === 'bn' ? 'পার্সেল ডিলিট করুন' : 'Delete Parcel',
      message: document.documentElement.lang === 'bn' 
        ? 'এই পার্সেলটি স্থায়ীভাবে মুছে ফেলা হবে। আপনি কি নিশ্চিত?' 
        : 'This parcel will be permanently deleted from your records. Are you sure?',
      type: 'danger',
      confirmText: document.documentElement.lang === 'bn' ? 'ডিলিট করুন' : 'Delete Now',
      onConfirm: () => {
        onDelete(id);
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleToolClick = (tool: typeof centralTools[0]) => {
    if (tool.isModal) {
      setEditingParcel(null);
      setIsModalOpen(true);
    } else if (onNavigate) {
      onNavigate(tool.tab);
    }
  };

  const handleOpenTracking = (parcel: Parcel) => {
    setSelectedTrackingParcel(parcel);
  };

  const isRtl = document.documentElement.dir === 'rtl';

  return (
    <div className="space-y-8 animate-fade-in relative pb-20">
      {/* Tracking Modal */}
      {selectedTrackingParcel && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] overflow-y-auto relative shadow-2xl animate-scale-in custom-scrollbar">
            <button 
              onClick={() => setSelectedTrackingParcel(null)} 
              className="absolute right-8 top-8 p-2 hover:bg-gray-100 rounded-full text-gray-400 z-50 transition-colors"
            >
              <X size={24} />
            </button>
            <div className="p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white">
                  <RotateCcw size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900">পার্সেল ট্রাকিং</h3>
                  <p className="text-gray-400 font-bold text-sm">ID: {selectedTrackingParcel.id}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-3xl p-6 mb-8 border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</p>
                  <p className="text-lg font-black text-gray-900 mt-1">{selectedTrackingParcel.customerName}</p>
                  <p className="text-xs font-bold text-gray-500">{selectedTrackingParcel.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</p>
                  <div className={`mt-1 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest border inline-block ${getStatusColor(selectedTrackingParcel.status)}`}>
                    {selectedTrackingParcel.status}
                  </div>
                </div>
              </div>

              <div className="space-y-0 relative">
                {/* Vertical Line */}
                <div className="absolute left-[1.375rem] top-2 bottom-2 w-0.5 bg-gray-100"></div>

                {selectedTrackingParcel.trackingHistory.slice().reverse().map((step, idx) => (
                  <div key={idx} className="relative pl-12 pb-10 last:pb-0 group">
                    {/* Circle Indicator */}
                    <div className={`absolute left-0 top-0 w-[2.75rem] h-[2.75rem] rounded-full border-4 border-white shadow-md flex items-center justify-center z-10 transition-transform group-hover:scale-110 ${idx === 0 ? 'bg-indigo-600 text-white animate-pulse' : 'bg-gray-100 text-gray-400'}`}>
                      {idx === 0 ? <Zap size={16} /> : <CheckCircle size={16} />}
                    </div>
                    
                    <div className="bg-white border border-gray-100 rounded-[1.5rem] p-5 shadow-sm hover:shadow-md transition-shadow group-hover:border-indigo-100">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <h4 className={`font-black text-sm uppercase tracking-widest ${idx === 0 ? 'text-indigo-600' : 'text-gray-500'}`}>{step.status}</h4>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                          <Calendar size={12} />
                          <span>{new Date(step.timestamp).toLocaleString('bn-BD')}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-start gap-2 text-xs font-bold text-gray-700">
                           <MapPin size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                           <span>অবস্থান: {step.location}</span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-50">
                           <div className="space-y-1">
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">প্রতিনিধি</p>
                              <div className="flex items-center gap-2">
                                <UserIcon size={12} className="text-indigo-400" />
                                <span className="text-xs font-black text-gray-800">{step.handlerName}</span>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <Phone size={12} className="text-indigo-400" />
                                <a href={`tel:${step.handlerPhone}`} className="text-xs font-bold text-indigo-600 hover:underline">{step.handlerPhone}</a>
                              </div>
                           </div>
                           <div className="space-y-1">
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">হাব যোগাযোগ</p>
                              <div className="flex items-center gap-2">
                                <Building2 size={12} className="text-emerald-400" />
                                <span className="text-xs font-black text-gray-800">Local Distribution Center</span>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <Phone size={12} className="text-emerald-400" />
                                <a href={`tel:${step.hubPhone}`} className="text-xs font-bold text-emerald-600 hover:underline">{step.hubPhone}</a>
                              </div>
                           </div>
                        </div>

                        {step.description && (
                          <div className="bg-gray-50 p-3 rounded-xl text-[11px] text-gray-500 italic font-medium leading-relaxed mt-2">
                            "{step.description}"
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog UI */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
             <div className={`p-8 ${confirmDialog.type === 'danger' ? 'bg-rose-50' : 'bg-emerald-50'} flex justify-center`}>
                <div className={`p-4 rounded-3xl ${confirmDialog.type === 'danger' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-[#00a651]'}`}>
                   {confirmDialog.type === 'danger' ? <AlertTriangle size={32} /> : <Pencil size={32} />}
                </div>
             </div>
             <div className="p-8 text-center space-y-4">
                <h3 className="text-xl font-black text-gray-900">{confirmDialog.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-bold">{confirmDialog.message}</p>
                <div className="flex gap-4 pt-4">
                   <button 
                      onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                      className="flex-1 py-4 px-6 rounded-2xl bg-gray-50 text-gray-500 font-black text-xs uppercase tracking-widest hover:bg-gray-100 transition-all"
                   >
                      Cancel
                   </button>
                   <button 
                      onClick={confirmDialog.onConfirm}
                      className={`flex-1 py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest text-white transition-all shadow-xl active:scale-95 ${
                         confirmDialog.type === 'danger' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100' : 'bg-[#00a651] hover:bg-[#008d44] shadow-emerald-100'
                      }`}
                   >
                      {confirmDialog.confirmText || 'Confirm'}
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity">
          <div className="bg-white rounded-[2.5rem] w-full max-w-3xl max-h-[90vh] overflow-y-auto relative shadow-2xl animate-fade-in custom-scrollbar">
            <button 
              onClick={() => {
                setIsModalOpen(false);
                setEditingParcel(null);
              }} 
              className="absolute right-8 top-8 p-2 hover:bg-gray-100 rounded-full text-gray-400 z-50 transition-colors"
            >
              <X size={24} />
            </button>
            <div className="p-2 sm:p-4">
              <ParcelForm 
                initialParcel={editingParcel || undefined}
                onSubmit={(p) => { 
                  if (editingParcel) {
                     onUpdateParcel({ ...editingParcel, ...p });
                  } else {
                     onAddParcel(p);
                  }
                  setIsModalOpen(false); 
                  setEditingParcel(null);
                }} 
                isModal={true} 
                t={t} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Hero Quick Stats Banner */}
      <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-emerald-50">
        <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform duration-700">
           <TrendingUp size={160} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
           <div className="space-y-2">
              <h2 className="text-3xl font-black tracking-tight">{t.dashboard} Overview</h2>
              <p className="text-emerald-400 font-bold text-sm">Managing {parcels.length} active consignments for {user.shopName}</p>
           </div>
           
           <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-[2rem] flex items-center gap-4 max-w-md shadow-inner backdrop-blur-sm animate-fade-in">
              <div className="bg-[#00a651] p-3 rounded-2xl text-white shadow-lg shadow-emerald-950/20 flex items-center justify-center shrink-0 animate-pulse">
                <Megaphone size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={12} className="text-emerald-400" />
                  <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">{document.documentElement.lang === 'bn' ? 'অফিসিয়াল আপডেট' : 'Official Update'}</p>
                </div>
                <p className="text-sm font-bold text-white leading-snug">
                  {document.documentElement.lang === 'bn' 
                    ? 'EKS কুরিয়ার সার্ভিসে এখন সারা দেশে হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি চার্জ মাত্র ১%! দ্রুত ও নির্ভরযোগ্য সেবায় আমাদের সাথেই থাকুন।' 
                    : 'Now enjoy nationwide Home Delivery and Cash on Delivery at only 1% charge with EKS Courier Service. Stay with us for fast & reliable service.'}
                </p>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        {centralTools.map((tool, i) => (
          <button 
            key={i} 
            onClick={() => handleToolClick(tool)} 
            className="bg-white border border-gray-100 p-4 rounded-[2rem] flex flex-col items-center justify-center space-y-3 hover:shadow-lg hover:-translate-y-1 transition-all active:scale-95 group"
          >
            <div className={`${tool.color} p-4 rounded-2xl group-hover:scale-110 transition-transform`}>
              <tool.icon size={24} />
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-gray-700 text-center leading-tight whitespace-nowrap">{tool.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 flex items-center space-x-4 rtl:space-x-reverse">
            <div className={`${stat.color} p-3 rounded-2xl text-white`}><stat.icon size={20} /></div>
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-xl font-extrabold text-gray-900 leading-none mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-extrabold text-gray-900 flex items-center space-x-2 rtl:space-x-reverse">
            <TrendingUp size={18} className="text-[#00a651]" />
            <span>Tracking</span>
          </h3>
          <div className="relative group w-full md:w-64">
            <Search className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#00a651]`} size={16} />
            <input 
              type="text" 
              placeholder="Filter consignments..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className={`w-full ${isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-emerald-100 outline-none text-xs transition-all`} 
            />
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredParcels.map((parcel) => (
              <div 
                key={parcel.id} 
                onClick={() => handleOpenTracking(parcel)}
                className="bg-white border border-gray-100 rounded-[2rem] p-5 hover:shadow-xl hover:shadow-emerald-50/50 transition-all border-b-4 border-b-transparent hover:border-b-[#00a651] cursor-pointer group/card"
              >
                <div className="flex justify-between items-start mb-4 rtl:flex-row-reverse">
                  <div className="relative group/status" onClick={e => e.stopPropagation()}>
                     <div className={`px-3 py-1.5 rounded-lg text-[9px] font-extrabold tracking-widest uppercase border flex items-center gap-2 cursor-pointer transition-all hover:brightness-95 ${getStatusColor(parcel.status)}`}>
                        {parcel.status}
                        <ChevronDown size={10} />
                     </div>
                     <select 
                        value={parcel.status}
                        onChange={(e) => onUpdateStatus(parcel.id, e.target.value as Parcel['status'])}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                     >
                        {['Pending', 'In Transit', 'Delivered', 'Returned', 'Partial Delivery', 'Paid', 'Hold'].map(s => (
                           <option key={s} value={s}>{s}</option>
                        ))}
                     </select>
                  </div>
                  <div className="flex items-center space-x-1 rtl:space-x-reverse">
                     <button onClick={(e) => handleEdit(parcel, e)} className="p-1.5 text-gray-300 hover:text-[#00a651] transition-colors"><Pencil size={14} /></button>
                     <button onClick={(e) => handleDeleteRequest(parcel.id, e)} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-gray-400 mb-1">{parcel.id}</p>
                      <h4 className="font-extrabold text-gray-900 leading-tight group-hover/card:text-[#00a651] transition-colors">{parcel.customerName}</h4>
                    </div>
                    <div className="text-gray-300 group-hover/card:text-[#00a651] group-hover/card:translate-x-1 transition-all">
                      <ArrowRight size={20} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center text-[11px] text-gray-600 font-semibold rtl:flex-row-reverse"><Phone size={12} className="mx-2 text-emerald-400" />{parcel.phone}</div>
                    <div className="flex items-start text-[11px] text-gray-500 rtl:flex-row-reverse"><MapPin size={12} className="mx-2 mt-0.5 text-emerald-300 shrink-0" /><span className="line-clamp-1">{parcel.address}</span></div>
                  </div>
                  <div className="pt-4 border-t border-gray-50 flex items-center justify-between rtl:flex-row-reverse">
                    <div>
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Amount</p>
                      <p className="text-lg font-black text-[#00a651] tracking-tight">৳{parcel.amount}</p>
                    </div>
                    <div className="text-[10px] font-bold text-gray-400">
                      View Timeline
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredParcels.length === 0 && (
            <div className="py-20 text-center">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-700">No consignments found</h3>
              <p className="text-gray-400 max-w-xs mx-auto">Try searching for a different name, phone, or ID.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
