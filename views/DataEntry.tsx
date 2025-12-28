
// Fix: Replaced non-existent OrgUnit.MAIN with OrgUnit.MEMBER
import React, { useState, useRef } from 'react';
import { Transaction, TransactionType, FinancialCategory, Member, Role, OrgUnit } from '../types';
import { Icons } from '../constants';

interface EntryProps {
  addTransaction: (tx: Transaction) => void;
  addMember: (m: Member) => void;
  members: Member[];
}

const DataEntryView: React.FC<EntryProps> = ({ addTransaction, addMember, members }) => {
  const [entryMode, setEntryMode] = useState<'FINANCE' | 'MEMBER'>('FINANCE');
  const [txType, setTxType] = useState<TransactionType>(TransactionType.INCOME);
  const [category, setCategory] = useState<FinancialCategory>(FinancialCategory.DUES);
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [selectedMember, setSelectedMember] = useState('');
  const [donorId, setDonorId] = useState('');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState<Transaction | null>(null);

  // New Member State
  const [memberName, setMemberName] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  // Fix: Replaced non-existent OrgUnit.MAIN with OrgUnit.MEMBER
  const [memberUnit, setMemberUnit] = useState<OrgUnit>(OrgUnit.MEMBER);
  const [memberRole, setMemberRole] = useState<Role>(Role.MEMBER);
  const [isLiable, setIsLiable] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setReceiptImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const numberToWords = (n: number) => {
    // Basic Turkish currency word converter (Mock logic for brevity)
    return n.toLocaleString('tr-TR') + " Türk Lirası";
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !desc) return;
    const newTx: Transaction = {
      id: 't' + Math.random().toString(36).substr(2, 5),
      type: txType,
      category,
      amount: parseFloat(amount),
      date: new Date().toISOString().split('T')[0],
      description: desc,
      memberId: selectedMember || undefined,
      donorIdNumber: donorId || undefined,
      receiptImage: receiptImage || undefined
    };
    addTransaction(newTx);
    if (newTx.type === TransactionType.INCOME) {
      setShowReceipt(newTx);
    }
    // Reset
    setAmount(''); setDesc(''); setSelectedMember(''); setDonorId(''); setReceiptImage(null);
  };

  const handleMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName || !memberPhone) return;
    const newMember: Member = {
      id: 'm' + Math.random().toString(36).substr(2, 5),
      name: memberName,
      phone: memberPhone,
      unit: memberUnit,
      role: memberRole,
      isDuesLiable: isLiable,
      joinDate: new Date().toISOString().split('T')[0],
      // Initialize with default values for required properties
      duesPaid: false,
      neighborhood: 'Başakşehir Mah.'
    };
    addMember(newMember);
    setMemberName(''); setMemberPhone(''); setEntryMode('FINANCE');
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-[#001f3f]">Veri Girişi</h2>
        <div className="flex bg-slate-200 p-1 rounded-xl">
          <button 
            onClick={() => setEntryMode('FINANCE')}
            className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all ${entryMode === 'FINANCE' ? 'bg-white text-[#001f3f] shadow-sm' : 'text-slate-500'}`}
          >MALİ</button>
          <button 
            onClick={() => setEntryMode('MEMBER')}
            className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all ${entryMode === 'MEMBER' ? 'bg-white text-[#001f3f] shadow-sm' : 'text-slate-500'}`}
          >ÜYE</button>
        </div>
      </div>

      {entryMode === 'FINANCE' ? (
        <form onSubmit={handleTxSubmit} className="space-y-4">
          <div className="flex p-1 bg-slate-200 rounded-2xl">
            <button type="button" onClick={() => {setTxType(TransactionType.INCOME); setCategory(FinancialCategory.DUES);}} className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${txType === TransactionType.INCOME ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500'}`}>GELİR</button>
            <button type="button" onClick={() => {setTxType(TransactionType.EXPENSE); setCategory(FinancialCategory.RENT);}} className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${txType === TransactionType.EXPENSE ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500'}`}>GİDER</button>
          </div>

          <div className="space-y-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Kategori</label>
                <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-[#001f3f]/10" value={category} onChange={(e) => setCategory(e.target.value as FinancialCategory)}>
                  {txType === TransactionType.INCOME ? (
                    <>
                      <option value={FinancialCategory.DUES}>Aidat Tahsilatı</option>
                      <option value={FinancialCategory.DONATION}>Bağış Kaydı</option>
                    </>
                  ) : (
                    <>
                      <option value={FinancialCategory.RENT}>Kira</option>
                      <option value={FinancialCategory.BROCHURE}>Broşür/Materyal</option>
                      <option value={FinancialCategory.FIELD}>Saha Çalışması</option>
                      <option value={FinancialCategory.CATERING}>İkram/Organizasyon</option>
                      <option value={FinancialCategory.UTILITIES}>Faturalar</option>
                      <option value={FinancialCategory.OTHER}>Diğer Giderler</option>
                    </>
                  )}
                </select>
             </div>

             {txType === TransactionType.INCOME && (
                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Kimden (Üye/Bağışçı)</label>
                   <div className="space-y-2">
                     <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-[#001f3f]/10" value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)}>
                       <option value="">Kayıtlı Üye Seçiniz (Opsiyonel)</option>
                       {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                     </select>
                     <input type="text" placeholder="T.C. No (Opsiyonel)" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-xs font-bold" value={donorId} onChange={(e) => setDonorId(e.target.value)} />
                   </div>
                </div>
             )}

             {txType === TransactionType.EXPENSE && (
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Belge / Fiş / Fatura</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-blue-300 hover:bg-blue-50/20 transition-all cursor-pointer overflow-hidden"
                  >
                    {receiptImage ? (
                      <img src={receiptImage} alt="receipt" className="max-h-32 object-contain" />
                    ) : (
                      <>
                        <div className="p-3 bg-slate-100 rounded-full mb-2"><Icons.Camera /></div>
                        <span className="text-[10px] font-bold uppercase">Görsel Yükle</span>
                      </>
                    )}
                    <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                  </div>
               </div>
             )}

             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Tutar (₺)</label>
                <input type="number" placeholder="0.00" className="w-full bg-slate-50 border-none rounded-2xl px-4 py-4 text-2xl font-black text-[#001f3f] focus:ring-2 focus:ring-[#001f3f]/10" value={amount} onChange={(e) => setAmount(e.target.value)} />
             </div>

             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Açıklama</label>
                <textarea placeholder="İşlem detayı..." className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-[#001f3f]/10 h-24" value={desc} onChange={(e) => setDesc(e.target.value)} />
             </div>
          </div>

          <button type="submit" className={`w-full py-5 rounded-[2rem] font-black text-white shadow-xl active:scale-95 transition-all ${txType === TransactionType.INCOME ? 'bg-emerald-600 shadow-emerald-100' : 'bg-red-600 shadow-red-100'}`}>
            KAYDI TAMAMLA {txType === TransactionType.INCOME && "& MAKBUZ OLUŞTUR"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleMemberSubmit} className="space-y-4">
           <div className="space-y-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Ad Soyad</label>
                <input type="text" placeholder="Üye adı..." className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold" value={memberName} onChange={(e) => setMemberName(e.target.value)} />
             </div>
             <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Telefon</label>
                <input type="tel" placeholder="05xx..." className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold" value={memberPhone} onChange={(e) => setMemberPhone(e.target.value)} />
             </div>
             <div className="grid grid-cols-2 gap-3">
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Birim</label>
                  <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-xs font-bold" value={memberUnit} onChange={(e) => setMemberUnit(e.target.value as OrgUnit)}>
                    {/* Fixed mapping error by casting Object.values to string array */}
                    {(Object.values(OrgUnit) as string[]).map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
               </div>
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Rol</label>
                  <select className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-xs font-bold" value={memberRole} onChange={(e) => setMemberRole(e.target.value as Role)}>
                    {/* Fixed mapping error by casting Object.values to string array */}
                    {(Object.values(Role) as string[]).map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
               </div>
             </div>
             <div className="flex items-center space-x-3 p-1">
                <input type="checkbox" checked={isLiable} onChange={(e) => setIsLiable(e.target.checked)} className="w-5 h-5 rounded-lg border-none bg-slate-200 text-[#001f3f]" />
                <span className="text-xs font-bold text-slate-600">Aidat ödemekle yükümlü</span>
             </div>
           </div>
           <button type="submit" className="w-full py-5 bg-[#001f3f] rounded-[2rem] font-black text-white shadow-xl shadow-blue-100">ÜYEYİ KAYDET</button>
        </form>
      )}

      {/* Professional Receipt Modal */}
      {showReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl my-auto print:shadow-none print:m-0">
            {/* Header */}
            <div className="bg-[#001f3f] p-6 text-white text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-3 border border-white/20">
                <Icons.Receipt />
              </div>
              <h3 className="font-black text-lg tracking-tight uppercase">TAHSİLAT MAKBUZU</h3>
              <p className="text-[9px] text-blue-200 uppercase font-black tracking-[0.2em] mt-1">Anahtar Parti Başakşehir İlçe Başkanlığı</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                 <div>
                    <p className="text-[8px] text-slate-400 font-black uppercase">Makbuz No</p>
                    <p className="text-xs font-black text-slate-900">#ANP-{showReceipt.id.toUpperCase()}</p>
                 </div>
                 <div className="text-right">
                    <p className="text-[8px] text-slate-400 font-black uppercase">Tarih</p>
                    <p className="text-xs font-black text-slate-900">{showReceipt.date}</p>
                 </div>
              </div>

              <div className="space-y-3 pt-2">
                 <div className="border-b border-slate-100 pb-2">
                    <p className="text-[8px] text-slate-400 font-black uppercase">Ödeyen / Bağışçı</p>
                    <p className="text-sm font-black text-[#001f3f]">
                      {members.find(m => m.id === showReceipt.memberId)?.name || "Kayıtlı Olmayan Bağışçı"}
                    </p>
                    {showReceipt.donorIdNumber && <p className="text-[10px] text-slate-500 font-bold">TC: {showReceipt.donorIdNumber}</p>}
                 </div>
                 
                 <div className="border-b border-slate-100 pb-2">
                    <p className="text-[8px] text-slate-400 font-black uppercase">Ödeme Türü</p>
                    <p className="text-xs font-black text-slate-700">{showReceipt.category}</p>
                 </div>

                 <div className="bg-[#001f3f]/5 p-4 rounded-2xl flex flex-col items-center">
                    <p className="text-[8px] text-[#001f3f]/60 font-black uppercase mb-1">Toplam Tutar</p>
                    <p className="text-3xl font-black text-[#001f3f]">₺{showReceipt.amount.toLocaleString('tr-TR')}</p>
                    <p className="text-[10px] text-slate-500 font-bold mt-1 lowercase italic">#{numberToWords(showReceipt.amount)}#</p>
                 </div>

                 <div className="pt-2">
                    <p className="text-[8px] text-slate-400 font-black uppercase mb-1">Açıklama</p>
                    <p className="text-[10px] font-bold text-slate-600 leading-relaxed italic border-l-2 border-[#001f3f]/20 pl-2">{showReceipt.description}</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
                 <div className="text-center">
                    <p className="text-[8px] text-slate-400 font-black uppercase mb-6">ÖDEYEN İMZA</p>
                    <div className="h-px bg-slate-200 mx-4"></div>
                 </div>
                 <div className="text-center">
                    <p className="text-[8px] text-slate-400 font-black uppercase mb-6">SAYMAN / BAŞKAN</p>
                    <div className="h-px bg-slate-200 mx-4"></div>
                 </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 flex gap-2 no-print">
              <button onClick={() => setShowReceipt(null)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase text-slate-600 shadow-sm active:bg-slate-100 transition-colors">Kapat</button>
              <button onClick={() => window.print()} className="flex-1 py-4 bg-[#001f3f] text-white rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-blue-100 active:bg-blue-900 flex items-center justify-center space-x-2">
                <Icons.Print />
                <span>Yazdır / PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataEntryView;