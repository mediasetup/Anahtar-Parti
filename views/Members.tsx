
import React, { useState } from 'react';
import { Member, Role } from '../types';
import { Icons } from '../constants';

interface MembersProps {
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
}

const MembersView: React.FC<MembersProps> = ({ members, setMembers }) => {
  const [filter, setFilter] = useState<'all' | 'unpaid'>('all');
  const [search, setSearch] = useState('');

  const filteredMembers = members.filter(m => {
    const matchesFilter = filter === 'all' || !m.duesPaid;
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.neighborhood.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sendWhatsApp = (member: Member) => {
    const message = `Sayın ${member.name}, Anahtar Parti Başakşehir İlçe Başkanlığı aidat ödemeniz beklemektedir. Gereğini bilgilerinize sunarız.`;
    const url = `https://wa.me/90${member.phone.replace(/\s/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Üye Rehberi</h2>
        <button className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-200">
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Üye veya mahalle ara..."
            className="w-full bg-white border border-slate-200 rounded-2xl px-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
        </div>
        
        <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
          <FilterTab active={filter === 'all'} onClick={() => setFilter('all')} label="Tümü" />
          <FilterTab active={filter === 'unpaid'} onClick={() => setFilter('unpaid')} label="Aidat Ödemeyenler" count={members.filter(m => !m.duesPaid).length} />
        </div>
      </div>

      {/* Member Cards */}
      <div className="space-y-4">
        {filteredMembers.map(member => (
          <div key={member.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 font-black text-lg">
                  {member.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{member.name}</h4>
                  <div className="flex flex-wrap gap-1 mt-1">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 uppercase">{member.role}</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-100 uppercase">{member.neighborhood}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => sendWhatsApp(member)}
                className="w-10 h-10 bg-green-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-green-100 active:scale-95 transition-transform"
              >
                <Icons.WhatsApp />
              </button>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Kayıt Tarihi</span>
                <span className="text-xs font-semibold text-slate-600">{member.joinDate}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${
                  member.duesPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700 animate-pulse'
                }`}>
                  {member.duesPaid ? 'AİDAT ÖDENDİ' : 'AİDAT BORCU VAR'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const FilterTab: React.FC<{ active: boolean, onClick: () => void, label: string, count?: number }> = ({ active, onClick, label, count }) => (
  <button 
    onClick={onClick}
    className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold border transition-all ${
      active ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-500 border-slate-200'
    }`}
  >
    {label} {count !== undefined && <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[9px] ${active ? 'bg-white/20' : 'bg-slate-100'}`}>{count}</span>}
  </button>
);

export default MembersView;