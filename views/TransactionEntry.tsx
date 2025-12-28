
import React, { useState, useEffect } from 'react';
import { TransactionType, FinancialCategory, Member, ViewType } from '../types';
import { Icons } from '../constants';
import { supabase } from '../services/supabaseService';

interface EntryProps {
  members: Member[];
  onRefresh: () => void;
  setView: (view: ViewType) => void;
}

const TransactionEntryView: React.FC<EntryProps> = ({ members, onRefresh, setView }) => {
  const [tab, setTab] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<string>(FinancialCategory.DUES);
  const [selectedMemberGsm, setSelectedMemberGsm] = useState('');
  const [manualDonorName, setManualDonorName] = useState('');
  const [isManualDonor, setIsManualDonor] = useState(false);
  const [paymentMonth, setPaymentMonth] = useState('Ocak 2025');
  const [loading, setLoading] = useState(false);
  const [kimeOdendi, setKimeOdendi] = useState('');
  const [customExpenseCategories, setCustomExpenseCategories] = useState<string[]>([]);
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const months = [
    "Ocak 2025", "Şubat 2025", "Mart 2025", "Nisan 2025", "Mayıs 2025", "Haziran 2025",
    "Temmuz 2025", "Ağustos 2025", "Eylül 2025", "Ekim 2025", "Kasım 2025", "Aralık 2025"
  ];

  const handleAddCategory = () => {
    if (newCatName && !customExpenseCategories.includes(newCatName)) {
      setCustomExpenseCategories([...customExpenseCategories, newCatName]);
      setCategory(newCatName);
      setNewCatName('');
      setShowNewCatInput(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // desc artık zorunlu değil
    if (!amount) return alert("Lütfen tutar giriniz.");
    if (tab === 'INCOME' && !isManualDonor && !selectedMemberGsm) return alert("Lütfen üye seçin.");
    
    setLoading(true);

    try {
      const targetTable = tab === 'INCOME' ? 'aidatlar' : 'giderler';
      const txPayload: any = {
        tutar: parseFloat(amount),
        aciklama: desc || '', // Boş bırakılabilir
        kategori: category,
        tarih: new Date().toISOString(),
        islem_yapan: 'Yusuf Enes Koçak'
      };

      if (tab === 'INCOME') {
        txPayload.gsm = isManualDonor ? 'DIS_BAGIS' : selectedMemberGsm;
        if (category === FinancialCategory.DUES) {
          txPayload.odenen_ay = paymentMonth;
        }
        if (isManualDonor) txPayload.aciklama = `[BAĞIŞÇI: ${manualDonorName}] ${txPayload.aciklama}`;
      } else {
        txPayload.kime_odendi = kimeOdendi;
      }

      const { error } = await supabase.from(targetTable).insert([txPayload]);
      if (error) throw error;

      alert(tab === 'INCOME' ? "İşlem Yusuf Enes Koçak tarafından başarıyla kaydedildi." : "Gider kaydı başarılı.");
      
      onRefresh();
      setView('dashboard');

    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <div className="bg-white p-1 rounded-2xl border border-slate-200 flex shadow-sm">
        <button type="button" onClick={() => { setTab('INCOME'); setCategory(FinancialCategory.DUES); }} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${tab === 'INCOME' ? 'bg-[#1A237E] text-white shadow-lg' : 'text-slate-400'}`}>GELİR GİRİŞİ</button>
        <button type="button" onClick={() => { setTab('EXPENSE'); setCategory(FinancialCategory.FIELD); }} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${tab === 'EXPENSE' ? 'bg-[#1A237E] text-white shadow-lg' : 'text-slate-400'}`}>GİDER ÇIKIŞI</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100 space-y-4">
          
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Kategori</label>
            <div className="flex gap-2">
              <select className="flex-1 bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold" value={category} onChange={(e) => setCategory(e.target.value)}>
                {tab === 'INCOME' ? (
                  <>
                    <option value={FinancialCategory.DUES}>Aidat Tahsilatı</option>
                    <option value={FinancialCategory.DONATION}>Bağış / Katkı Payı</option>
                  </>
                ) : (
                  <>
                    <option value={FinancialCategory.FIELD}>Saha Çalışması</option>
                    <option value={FinancialCategory.RENT}>Kira</option>
                    <option value={FinancialCategory.UTILITIES}>Fatura</option>
                    <option value={FinancialCategory.OTHER}>Diğer Harcamalar</option>
                    {customExpenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </>
                )}
              </select>
              {tab === 'EXPENSE' && (
                <button type="button" onClick={() => setShowNewCatInput(!showNewCatInput)} className="bg-slate-100 p-4 rounded-2xl text-[#1A237E]">
                  <Icons.Plus />
                </button>
              )}
            </div>
            {showNewCatInput && (
              <div className="mt-3 flex gap-2 animate-in slide-in-from-top-2">
                <input type="text" placeholder="Kategori Adı" className="flex-1 bg-blue-50 border-none rounded-xl px-4 py-2 text-xs font-bold" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
                <button type="button" onClick={handleAddCategory} className="bg-[#1A237E] text-white px-4 rounded-xl text-[10px] font-black">EKLE</button>
              </div>
            )}
          </div>

          {tab === 'INCOME' ? (
            <div className="space-y-4 pt-2 border-t border-slate-50">
              <div className="flex items-center justify-between px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">Tahsilat Detayı</label>
                <button type="button" onClick={() => setIsManualDonor(!isManualDonor)} className="text-[9px] font-black text-blue-600 underline">
                  {isManualDonor ? "Kayıtlı Üyelerden Seç" : "Teşkilat Dışı Bağışçı"}
                </button>
              </div>
              
              {!isManualDonor ? (
                <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold shadow-inner" value={selectedMemberGsm} onChange={(e) => setSelectedMemberGsm(e.target.value)}>
                  <option value="">Üye Seçin...</option>
                  {members.map(m => <option key={m.id} value={m.phone}>{m.name}</option>)}
                </select>
              ) : (
                <input type="text" placeholder="Bağışçı Ad Soyad" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold shadow-inner" value={manualDonorName} onChange={(e) => setManualDonorName(e.target.value)} />
              )}

              {category === FinancialCategory.DUES && (
                <div className="animate-in fade-in">
                   <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Ödeme Yapılan Ay</label>
                   <select className="w-full bg-blue-50 border-none rounded-2xl px-4 py-4 text-sm font-bold text-[#1A237E]" value={paymentMonth} onChange={(e) => setPaymentMonth(e.target.value)}>
                     {months.map(m => <option key={m} value={m}>{m}</option>)}
                   </select>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 pt-2 border-t border-slate-50">
               <label className="block text-[10px] font-black text-slate-400 uppercase ml-1">Kime / Hangi Birime Ödendi?</label>
               <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold shadow-inner" value={kimeOdendi} onChange={(e) => setKimeOdendi(e.target.value)}>
                  <option value="">Seçiniz (Opsiyonel)</option>
                  <optgroup label="Teşkilat Üyeleri (users)">
                    {members.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </optgroup>
                  <optgroup label="Kurumsal Birimler">
                    <option value="İlçe Sekreterliği">İlçe Sekreterliği</option>
                    <option value="Teşkilat Başkanlığı">Teşkilat Başkanlığı</option>
                    <option value="Gençlik Kolları">Gençlik Kolları</option>
                    <option value="Kadın Kolları">Kadın Kolları</option>
                    <option value="Diğer">Diğer</option>
                  </optgroup>
               </select>
               <input type="text" placeholder="Listede yoksa buraya manuel yazın..." className="w-full bg-slate-50 border-none rounded-2xl px-4 py-2 text-xs font-bold" value={kimeOdendi} onChange={(e) => setKimeOdendi(e.target.value)} />
            </div>
          )}
          
          <input type="number" placeholder="Tutar (₺)" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-2xl font-black text-[#1A237E]" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <textarea placeholder="Açıklama (Opsiyonel)" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-sm font-bold h-24" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>

        <button type="submit" disabled={loading} className="w-full py-5 bg-[#1A237E] rounded-3xl font-black text-white shadow-2xl active:scale-95 disabled:opacity-50">
          {loading ? 'KAYDEDİLİYOR...' : 'KAYDI TAMAMLA & ONAYLA'}
        </button>
      </form>
    </div>
  );
};

export default TransactionEntryView;
