
import React, { useState } from 'react';
import { Member, Transaction, FinancialCategory, UserRole, TEŞKİLAT_BİRİMLERİ } from '../types';
import { Icons } from '../constants';
import { deleteMember, updateMember, createMember } from '../services/supabaseService';

interface MembersProps {
  members: Member[];
  transactions: Transaction[];
  userRole: UserRole;
  onRefresh: () => void;
}

const MemberListView: React.FC<MembersProps> = ({ members, transactions, userRole, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'YONETIM' | 'TESKILAT' | 'PARTI'>('YONETIM');
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [selectedKarneMember, setSelectedKarneMember] = useState<Member | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState<Partial<Member>>({
    name: '',
    phone: '',
    role: 'Yönetim Kurulu',
    unit: 'İlçe Yönetim Kurulu Üyesi',
    isDuesLiable: true,
    neighborhood: 'Başakşehir'
  });

  const months_list = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", 
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];

  const calculateDebtCount = (member: Member) => {
    if (!member.isDuesLiable) return 0;
    const currentMonthIndex = new Date().getMonth();
    let unpaid = 0;
    
    for (let i = 0; i <= currentMonthIndex; i++) {
      const monthStr = `${months_list[i]} 2025`;
      const isPaid = transactions.some(t => 
        (t.memberId === member.phone || t.memberId === member.id) && 
        t.category === FinancialCategory.DUES && 
        (t.description || '').includes(monthStr)
      );
      if (!isPaid) unpaid++;
    }
    return unpaid;
  };

  const yonetimList = members.filter(m => m.role === 'Yönetim Kurulu');
  const teskilatList = members.filter(m => m.role === 'Teşkilat Üyesi');
  const partiList = members.filter(m => m.role === 'Parti Üyesi');

  const getFilteredList = () => {
    let base = [];
    if (activeTab === 'YONETIM') base = yonetimList;
    else if (activeTab === 'TESKILAT') base = teskilatList;
    else base = partiList;

    return base.filter(m => m.name?.toLowerCase().includes(search.toLowerCase()));
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name || !newMember.phone) return alert("Lütfen ad ve telefon giriniz.");
    try {
      await createMember(newMember);
      alert("Üye başarıyla kaydedildi.");
      setShowAddModal(false);
      onRefresh();
    } catch (err: any) {
      alert("Hata: " + err.message);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    try {
      await updateMember(editingMember.id, editingMember);
      alert("Üye başarıyla güncellendi.");
      setEditingMember(null);
      onRefresh();
    } catch (err: any) {
      alert("Hata: " + err.message);
    }
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-[#1A237E]">Teşkilat Denetimi</h2>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-[#1A237E] text-white w-12 h-12 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center"
        >
          <Icons.Plus />
        </button>
      </div>

      <div className="bg-slate-100 p-1.5 rounded-[1.5rem] flex border border-slate-200 shadow-inner">
        <button onClick={() => setActiveTab('YONETIM')} className={`flex-1 py-3 text-[9px] font-black rounded-xl transition-all ${activeTab === 'YONETIM' ? 'bg-[#1A237E] text-white shadow-md' : 'text-slate-500'}`}>YÖNETİM</button>
        <button onClick={() => setActiveTab('TESKILAT')} className={`flex-1 py-3 text-[9px] font-black rounded-xl transition-all ${activeTab === 'TESKILAT' ? 'bg-[#1A237E] text-white shadow-md' : 'text-slate-500'}`}>TEŞKİLAT</button>
        <button onClick={() => setActiveTab('PARTI')} className={`flex-1 py-3 text-[9px] font-black rounded-xl transition-all ${activeTab === 'PARTI' ? 'bg-[#1A237E] text-white shadow-md' : 'text-slate-500'}`}>PARTİ ÜYELERİ</button>
      </div>

      <div className="relative">
        <input type="text" placeholder="İsimle sorgula..." className="w-full bg-white border-none rounded-[1.5rem] px-12 py-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-[#1A237E]/10" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"><Icons.Search /></div>
      </div>

      <div className="space-y-4 pb-20">
        {getFilteredList().length > 0 ? getFilteredList().map(member => {
          const debt = calculateDebtCount(member);
          return (
            <div key={member.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden active:scale-[0.98] transition-all">
               <div className="p-5 flex items-center justify-between" onClick={() => {
                 // Mali karne ONLY for Management Tab
                 if (member.role === 'Yönetim Kurulu') setSelectedKarneMember(member);
               }}>
                 <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-[#1A237E] font-black text-xl border border-slate-100 uppercase">
                       {member.name?.charAt(0) || '?'}
                    </div>
                    <div className="min-w-0">
                       <h4 className="font-black text-slate-900 text-sm truncate leading-tight">{member.name}</h4>
                       <div className="flex flex-col space-y-1 mt-1.5">
                         <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-700 w-max">
                           {member.unit || 'Birim Yok'}
                         </span>
                       </div>
                    </div>
                 </div>
                 <div className="flex items-center space-x-3">
                    {debt > 0 && member.isDuesLiable && (
                      <span className="text-[10px] font-black text-rose-500 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100">-{debt} Ay</span>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); setEditingMember(member); }} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100">
                       <Icons.Dashboard />
                    </button>
                 </div>
               </div>
            </div>
          );
        }) : (
          <div className="text-center py-20 text-slate-300 font-bold uppercase text-xs">Bu kategoride kayıt bulunamadı.</div>
        )}
      </div>

      {/* New Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[160] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="bg-[#1A237E] p-6 text-white text-center">
              <h3 className="text-sm font-black uppercase tracking-widest">Yeni Teşkilat Kaydı</h3>
            </div>
            <form onSubmit={handleAddMember} className="p-8 space-y-4">
               <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Ad Soyad</label>
                  <input type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-bold" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} required />
               </div>
               <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-1">GSM No (05xx...)</label>
                  <input type="tel" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-bold" value={newMember.phone} onChange={e => setNewMember({...newMember, phone: e.target.value})} required />
               </div>
               <div className="grid grid-cols-2 gap-3">
                  <div>
                     <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Üyelik Rolü</label>
                     <select className="w-full bg-slate-50 border-none rounded-xl px-3 py-3 text-[10px] font-black" value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value})}>
                        <option value="Yönetim Kurulu">Yönetim Kurulu</option>
                        <option value="Teşkilat Üyesi">Teşkilat Üyesi</option>
                        <option value="Parti Üyesi">Parti Üyesi</option>
                     </select>
                  </div>
                  <div>
                     <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Teşkilat Birimi</label>
                     <select className="w-full bg-slate-50 border-none rounded-xl px-3 py-3 text-[10px] font-black" value={newMember.unit} onChange={e => setNewMember({...newMember, unit: e.target.value})}>
                        {TEŞKİLAT_BİRİMLERİ.map(u => <option key={u} value={u}>{u}</option>)}
                     </select>
                  </div>
               </div>
               <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl">
                  <input type="checkbox" checked={newMember.isDuesLiable} onChange={e => setNewMember({...newMember, isDuesLiable: e.target.checked})} className="w-5 h-5 rounded-lg border-none bg-slate-200 text-[#1A237E]" />
                  <span className="text-[10px] font-black text-slate-500 uppercase">Aidat Yükümlüsü</span>
               </div>
               <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase">İptal</button>
                  <button type="submit" className="flex-[2] py-4 bg-[#1A237E] text-white rounded-2xl text-[10px] font-black uppercase shadow-xl shadow-indigo-100">KAYDET</button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* Karne Modal - ONLY for Yönetim Kurulu */}
      {selectedKarneMember && (
        <div className="fixed inset-0 z-[150] bg-[#1A237E]/95 backdrop-blur-2xl flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 flex flex-col max-h-[85vh]">
             <div className="bg-[#1A237E] p-8 text-white relative">
                <button onClick={() => setSelectedKarneMember(null)} className="absolute right-6 top-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                   <Icons.Plus className="rotate-45" />
                </button>
                <p className="text-[9px] font-black text-blue-300 uppercase tracking-widest mb-1">Mali Sicil Karnesi</p>
                <h3 className="text-xl font-black uppercase tracking-tighter leading-tight">{selectedKarneMember.name}</h3>
                <p className="text-[10px] font-black text-blue-100/60 uppercase mt-1">{selectedKarneMember.role} • {selectedKarneMember.unit}</p>
             </div>
             <div className="p-6 overflow-y-auto space-y-8 no-scrollbar">
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center">
                     <span className="w-1 h-3 bg-indigo-600 rounded-full mr-2"></span>
                     2025 Aidat Çizelgesi
                   </h4>
                   <div className="grid grid-cols-4 gap-3">
                      {months_list.map(m => {
                        const monthStr = `${m} 2025`;
                        const isPaid = transactions.some(t => 
                          (t.memberId === selectedKarneMember.id || t.memberId === selectedKarneMember.phone) && 
                          t.category === FinancialCategory.DUES && 
                          (t.description || '').includes(monthStr)
                        );
                        return (
                          <div key={m} className={`p-2.5 rounded-2xl text-center border transition-all ${
                            isPaid ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-slate-50 border-slate-100 text-slate-400'
                          }`}>
                            <p className="text-[8px] font-black uppercase mb-1">{m}</p>
                            <div className="flex justify-center">
                              {isPaid ? <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div> : <div className="w-2 h-2 rounded-full bg-slate-200"></div>}
                            </div>
                          </div>
                        );
                      })}
                   </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase text-center">Bu karne sadece yönetim kurulu üyeleri için tanzim edilmektedir.</p>
                </div>
             </div>
             <div className="p-6 border-t border-slate-100">
                <button onClick={() => setSelectedKarneMember(null)} className="w-full py-4 bg-slate-50 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest">Kapat</button>
             </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-[160] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-6">
          <form onSubmit={handleUpdate} className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 space-y-6 animate-in zoom-in">
            <h3 className="text-center font-black text-[#1A237E] uppercase text-sm">Üye Düzenle</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Ad Soyad</label>
                <input type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-bold" value={editingMember.name} onChange={e => setEditingMember({...editingMember, name: e.target.value})} required />
              </div>
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Telefon Numarası</label>
                <input type="tel" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-bold" value={editingMember.phone} onChange={e => setEditingMember({...editingMember, phone: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Rol</label>
                    <select className="w-full bg-slate-50 border-none rounded-xl px-3 py-3 text-[10px] font-black" value={editingMember.role} onChange={e => setEditingMember({...editingMember, role: e.target.value})}>
                       <option value="Yönetim Kurulu">Yönetim Kurulu</option>
                       <option value="Teşkilat Üyesi">Teşkilat Üyesi</option>
                       <option value="Parti Üyesi">Parti Üyesi</option>
                    </select>
                 </div>
                 <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Birim</label>
                    <select className="w-full bg-slate-50 border-none rounded-xl px-3 py-3 text-[10px] font-black" value={editingMember.unit || ''} onChange={e => setEditingMember({...editingMember, unit: e.target.value})}>
                      {TEŞKİLAT_BİRİMLERİ.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                    </select>
                 </div>
              </div>
              <div className="flex items-center space-x-3 p-1">
                 <input type="checkbox" checked={editingMember.isDuesLiable} onChange={e => setEditingMember({...editingMember, isDuesLiable: e.target.checked})} className="w-5 h-5 rounded-lg border-none bg-slate-100 text-[#1A237E]" />
                 <span className="text-[10px] font-black text-slate-500 uppercase">Aidat Ödeme Yükümlüsü</span>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEditingMember(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase">Vazgeç</button>
              <button type="submit" className="flex-[2] py-4 bg-[#1A237E] text-white rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-indigo-100">GÜNCELLE</button>
            </div>
            <button type="button" onClick={() => { if(window.confirm("Bu üyeyi tamamen silmek istediğinizden emin misiniz?")) { deleteMember(editingMember.id); setEditingMember(null); onRefresh(); } }} className="w-full text-rose-500 text-[10px] font-black uppercase py-2">SİSTEMDEN SİL</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default MemberListView;
