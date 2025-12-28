
import React, { useState } from 'react';
import { Member, Transaction, FinancialCategory } from '../types';
import { Icons } from '../constants';

interface TrackingProps {
  members: Member[];
  transactions: Transaction[];
}

const MemberTrackingView: React.FC<TrackingProps> = ({ members, transactions }) => {
  const [activeTab, setActiveTab] = useState<'ALL' | 'UNPAID'>('ALL');
  const [search, setSearch] = useState('');

  const calculateDebt = (member: Member) => {
    if (!member.isDuesLiable) return 0;
    
    const joinDate = new Date(member.joinDate);
    const today = new Date();
    const monthsDiff = (today.getFullYear() - joinDate.getFullYear()) * 12 + (today.getMonth() - joinDate.getMonth()) + 1;
    
    const paidMonths = transactions.filter(t => 
      t.memberId === member.id && t.category === FinancialCategory.DUES
    ).length;

    return Math.max(0, monthsDiff - paidMonths);
  };

  const sendReminder = (member: Member, debt: number) => {
    const msg = `Sayın ${member.name}, Anahtar Parti Başakşehir İlçe Başkanlığı kayıtlarına göre ${debt} aylık aidat borcunuz bulunmaktadır. Gereğini rica ederiz.`;
    window.open(`https://wa.me/90${member.phone.replace(/\s/g,'')}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const displayList = members.filter(m => {
    const debt = calculateDebt(m);
    const matchesTab = activeTab === 'ALL' || debt > 0;
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="p-6 space-y-5 animate-in fade-in duration-300">
      <h2 className="text-xl font-black text-[#001f3f]">Üye & Aidat Takibi</h2>

      {/* Search & Tabs */}
      <div className="space-y-4">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Üye ara..." 
            className="w-full bg-white border-none rounded-2xl px-12 py-4 text-sm font-bold shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
        </div>

        <div className="flex space-x-2">
           <TabButton active={activeTab === 'ALL'} onClick={() => setActiveTab('ALL')} label="TÜM ÜYELER" />
           <TabButton active={activeTab === 'UNPAID'} onClick={() => setActiveTab('UNPAID')} label="BORCU OLANLAR" count={members.filter(m => calculateDebt(m) > 0).length} />
        </div>
      </div>

      {/* Member List */}
      <div className="space-y-4">
        {displayList.map(member => {
          const debt = calculateDebt(member);
          return (
            <div key={member.id} className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-sm relative overflow-hidden active:scale-[0.98] transition-transform">
               <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                     <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-[#001f3f] font-black text-xl">
                        {member.name.split(' ').map(n => n[0]).join('')}
                     </div>
                     <div>
                        <h4 className="font-black text-slate-900 text-sm">{member.name}</h4>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                           <span className="text-[9px] font-black px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 uppercase">{member.role}</span>
                           <span className="text-[9px] font-black px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500 border border-slate-100 uppercase">{member.unit}</span>
                        </div>
                     </div>
                  </div>
                  {debt > 0 && (
                    <button 
                      onClick={() => sendReminder(member, debt)}
                      className="w-11 h-11 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100 active:scale-90 transition-all"
                    >
                      <Icons.WhatsApp />
                    </button>
                  )}
               </div>

               <div className="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex flex-col">
                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Kayıt Tarihi</span>
                     <span className="text-[10px] font-black text-slate-700 uppercase">{new Date(member.joinDate).toLocaleDateString('tr-TR', {month: 'long', year: 'numeric'})}</span>
                  </div>
                  <div className="text-right">
                     {debt > 0 ? (
                        <div className="bg-red-50 px-3 py-1.5 rounded-xl border border-red-100 flex flex-col items-end">
                           <span className="text-[8px] font-black text-red-400 uppercase">Geciken Aidat</span>
                           <span className="text-xs font-black text-red-600 animate-pulse">{debt} AY BORÇ</span>
                        </div>
                     ) : (
                        <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 flex flex-col items-end">
                           <span className="text-[8px] font-black text-emerald-400 uppercase">Aidat Durumu</span>
                           <span className="text-xs font-black text-emerald-600">ÖDEME TAMAM</span>
                        </div>
                     )}
                  </div>
               </div>
            </div>
          );
        })}
        {displayList.length === 0 && (
          <div className="py-20 text-center text-slate-300 font-black uppercase text-xs tracking-widest">Listelenecek üye bulunamadı</div>
        )}
      </div>
    </div>
  );
};

const TabButton: React.FC<{ active: boolean, onClick: () => void, label: string, count?: number }> = ({ active, onClick, label, count }) => (
  <button 
    onClick={onClick}
    className={`flex-1 px-4 py-3 rounded-2xl text-[10px] font-black transition-all border ${
      active ? 'bg-[#001f3f] text-white border-[#001f3f] shadow-lg shadow-blue-100' : 'bg-white text-slate-400 border-slate-200'
    }`}
  >
    {label} {count !== undefined && <span className={`ml-1 px-1.5 py-0.5 rounded-lg ${active ? 'bg-white/20' : 'bg-slate-100'}`}>{count}</span>}
  </button>
);

export default MemberTrackingView;
