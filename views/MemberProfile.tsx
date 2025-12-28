
import React from 'react';
import { Transaction } from '../types';
import { Icons } from '../constants';
import { shareReceiptViaWhatsApp } from '../services/pdfService';

interface ProfileProps {
  transactions: Transaction[];
}

const MemberProfileView: React.FC<ProfileProps> = ({ transactions }) => {
  // Filters transactions processed by the specific admin
  const myProcessedTxs = transactions.filter(t => t.processedBy === 'Yusuf Enes Koçak');

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-[#1A237E]">Yönetici Profili</h2>
        <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
          AKTİF OTURUM
        </div>
      </div>

      {/* Fixed Admin Card */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 relative overflow-hidden">
        <div className="flex items-center space-x-6 relative z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-[#1A237E] to-blue-800 rounded-[2rem] flex items-center justify-center text-white font-black text-4xl shadow-xl shrink-0 border-4 border-white">
            YK
          </div>
          <div className="min-w-0">
            <h3 className="text-2xl font-black text-slate-900 leading-tight">Yusuf Enes Koçak</h3>
            <p className="text-[10px] text-[#1A237E] font-black uppercase tracking-[0.2em] mt-2">Başakşehir Teşkilatı</p>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">İdari ve Mali İşler Başkanı</p>
          </div>
        </div>
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-[#1A237E]/5 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="bg-[#1A237E] rounded-[2.5rem] p-8 text-white shadow-2xl">
        <h4 className="text-sm font-black uppercase tracking-widest opacity-60 mb-4 text-blue-200">Başkanlık Yetkileri</h4>
        <div className="grid grid-cols-1 gap-3">
          {[
            "Teşkilat Finans Denetimi",
            "Üye Kayıt ve Rol Yönetimi",
            "Mali Rapor Onay Mekanizması",
            "Saha Çalışması Bütçe Yönetimi"
          ].map((item, i) => (
            <div key={i} className="flex items-center space-x-3 bg-white/10 p-3 rounded-2xl border border-white/5">
              <span className="text-emerald-400 text-xs">✔</span>
              <span className="text-[10px] font-black uppercase tracking-wider">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 pb-12">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Onayladığınız Son İşlemler</h4>
        <div className="space-y-3">
          {myProcessedTxs.length > 0 ? myProcessedTxs.slice(0, 5).map(t => (
            <div key={t.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 flex items-center justify-between shadow-sm">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-slate-800 mb-1 truncate">{t.description || t.category}</p>
                <div className="flex items-center space-x-2">
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded border uppercase ${
                    t.type === 'GELİR' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                  }`}>
                    {t.category}
                  </span>
                  <p className="text-[9px] text-slate-400 font-bold">{new Date(t.date).toLocaleDateString('tr-TR')}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 ml-4">
                <p className="text-sm font-black text-[#1A237E]">₺{t.amount.toLocaleString('tr-TR')}</p>
                <button onClick={() => shareReceiptViaWhatsApp(t)} className="w-10 h-10 bg-blue-50 text-[#1A237E] rounded-2xl flex items-center justify-center active:scale-90">
                  <Icons.WhatsApp />
                </button>
              </div>
            </div>
          )) : (
            <p className="text-center py-10 text-slate-300 font-black uppercase text-[10px]">İşlem geçmişi henüz oluşmadı.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberProfileView;
