
import React, { useState } from 'react';
import { Transaction, TransactionType, Member, UserRole, FinancialCategory } from '../types';
import { Icons } from '../constants';
import { deleteTransaction } from '../services/supabaseService';
import { shareReceiptViaWhatsApp } from '../services/pdfService';
import * as XLSX from 'xlsx';

interface DashboardProps {
  transactions: Transaction[];
  members: Member[];
  userRole: UserRole;
  onRefresh: () => void;
}

const DashboardView: React.FC<DashboardProps> = ({ transactions, members, userRole, onRefresh }) => {
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [showDebtDetail, setShowDebtDetail] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const incomes = transactions.filter(t => t.type === TransactionType.INCOME);
  const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
  
  const totalIncome = incomes.reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const handleDelete = async (tx: Transaction) => {
    if (window.confirm("Bu işlemi silmek istediğinize emin misiniz?")) {
      try {
        await deleteTransaction(tx);
        onRefresh();
      } catch (err: any) {
        alert("Hata: " + err.message);
      }
    }
  };

  const exportToExcel = (mode: 'MONTHLY' | 'YEARLY') => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const filteredTransactions = transactions.filter(t => {
      const txDate = new Date(t.date);
      if (mode === 'MONTHLY') {
        return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      }
      return txDate.getFullYear() === currentYear;
    });

    if (filteredTransactions.length === 0) {
      alert("Bu döneme ait kayıt bulunamadı.");
      return;
    }

    const data = filteredTransactions.map(t => ({
      'Tarih': new Date(t.date).toLocaleDateString('tr-TR'),
      'İşlem Türü': t.type,
      'Kategori': t.category,
      'Tutar (₺)': t.amount,
      'Üye/Bağışçı/Ödenen': t.donorName || t.kimeOdendi || t.memberId || '-',
      'Açıklama': t.description || '-'
      // 'Onaylayan' sütunu talebiniz üzerine kaldırıldı
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Mali Rapor");
    
    const fileName = mode === 'MONTHLY' 
      ? `${now.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}_Mali_Rapor.xlsx`
      : `${currentYear}_Yillik_Mali_Rapor.xlsx`;

    XLSX.writeFile(wb, fileName);
    setShowExportModal(false);
  };

  // Detaylı Borç Hesaplama Logic
  const calculateDetailedIndebtedness = () => {
    const months = ["Ocak 2025", "Şubat 2025", "Mart 2025", "Nisan 2025", "Mayıs 2025", "Haziran 2025", "Temmuz 2025", "Ağustos 2025", "Eylül 2025", "Ekim 2025", "Kasım 2025", "Aralık 2025"];
    const currentMonthIndex = new Date().getMonth();
    
    return members.filter(m => m.isDuesLiable).map(m => {
      const unpaidMonths = [];
      for (let i = 0; i <= currentMonthIndex; i++) {
        const monthLabel = months[i];
        const isPaid = transactions.some(t => 
          (t.memberId === m.id || t.memberId === m.phone) && 
          t.category === FinancialCategory.DUES && 
          t.description.includes(monthLabel)
        );
        if (!isPaid) unpaidMonths.push(monthLabel);
      }
      return { member: m, unpaidMonths };
    }).filter(item => item.unpaidMonths.length > 0);
  };

  const indebtedList = calculateDetailedIndebtedness();

  return (
    <div className="p-5 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-[#1A237E]">Genel Muhasebe</h2>
        <button 
          onClick={() => setShowExportModal(true)}
          className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-emerald-100 active:scale-95 transition-all"
        >
          <Icons.Print />
          <span>Excel Raporu</span>
        </button>
      </div>

      <div className="bg-[#1A237E] text-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-blue-100/50 text-[10px] font-black uppercase tracking-widest mb-1">Kasa Mevcudu</p>
          <h3 className="text-4xl font-black tracking-tighter">₺{balance.toLocaleString('tr-TR')}</h3>
          
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-3xl p-5 border border-white/5 backdrop-blur-sm">
              <p className="text-[8px] text-blue-200 font-black uppercase mb-1">Toplam Tahsilat</p>
              <p className="text-xl font-black text-emerald-400">₺{totalIncome.toLocaleString('tr-TR')}</p>
            </div>
            <div className="bg-white/10 rounded-3xl p-5 border border-white/5 backdrop-blur-sm">
              <p className="text-[8px] text-blue-200 font-black uppercase mb-1">Toplam Gider</p>
              <p className="text-xl font-black text-rose-300">₺{totalExpense.toLocaleString('tr-TR')}</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
      </div>

      {/* Borç Takip Paneli */}
      <div 
        onClick={() => setShowDebtDetail(true)}
        className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all hover:bg-slate-50"
      >
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center border border-rose-100">
            <Icons.Users />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aidat Denetimi</p>
            <p className="text-sm font-black text-slate-900">{indebtedList.length} Üye Borçlu Görünüyor</p>
          </div>
        </div>
        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300">
           <Icons.Dashboard />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-black text-[#1A237E] uppercase text-xs tracking-widest pl-1">İşlem Hareketleri</h3>
        <div className="space-y-3">
          {transactions.slice(0, 10).map(t => (
            <div key={t.id} onClick={() => t.type === TransactionType.INCOME && setActiveReceipt(t)} className="bg-white p-4 rounded-3xl border border-slate-100 flex items-center justify-between shadow-sm active:bg-slate-50 transition-all cursor-pointer">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black ${
                  t.type === TransactionType.INCOME ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}>
                  {t.type === TransactionType.INCOME ? '+' : '-'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 leading-tight truncate">{t.category}</p>
                  <p className="text-[10px] text-slate-400 font-bold truncate w-32">{t.description || '-'}</p>
                </div>
              </div>
              <div className="text-right flex items-center space-x-3">
                <div>
                   <p className={`text-sm font-black ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'}`}>₺{t.amount.toLocaleString('tr-TR')}</p>
                   <p className="text-[9px] text-slate-400 font-bold">{new Date(t.date).toLocaleDateString('tr-TR')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rapor Dışa Aktarım Modalı */}
      {showExportModal && (
        <div className="fixed inset-0 z-[150] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 space-y-6 shadow-2xl animate-in zoom-in duration-300">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto border border-emerald-100 mb-4">
                <Icons.Print />
              </div>
              <h3 className="text-xl font-black text-[#1A237E] uppercase tracking-tighter">Rapor Hazırlama</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hangi dönemin raporunu almak istersiniz?</p>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => exportToExcel('MONTHLY')}
                className="w-full py-5 bg-[#1A237E] text-white rounded-[1.5rem] text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-100 flex items-center justify-center space-x-3"
              >
                <span>Aylık Rapor Al</span>
              </button>
              <button 
                onClick={() => exportToExcel('YEARLY')}
                className="w-full py-5 bg-white border-2 border-slate-100 text-slate-600 rounded-[1.5rem] text-xs font-black uppercase tracking-widest flex items-center justify-center space-x-3"
              >
                <span>Yıllık Rapor Al</span>
              </button>
            </div>
            
            <button 
              onClick={() => setShowExportModal(false)}
              className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest"
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}

      {/* Detaylı Borç Listesi Modalı */}
      {showDebtDetail && (
        <div className="fixed inset-0 z-[120] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300 flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-[#1A237E] text-white">
              <h3 className="font-black uppercase text-xs tracking-widest">Borçlu Üyeler Mali Listesi</h3>
              <button onClick={() => setShowDebtDetail(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                 <Icons.Plus className="rotate-45" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 no-scrollbar">
              {indebtedList.length > 0 ? indebtedList.map(item => (
                <div key={item.member.id} className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="text-xs font-black text-slate-900">{item.member.name}</p>
                      <p className="text-[8px] font-black text-slate-400 uppercase">{item.member.unit}</p>
                    </div>
                    <span className="text-[9px] font-black px-2.5 py-1 rounded-full bg-rose-100 text-rose-600 border border-rose-200">{item.unpaidMonths.length} Ay Borç</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.unpaidMonths.map(m => (
                      <span key={m} className="text-[8px] font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-lg">{m}</span>
                    ))}
                  </div>
                </div>
              )) : (
                <p className="text-center py-10 text-slate-400 font-black text-xs uppercase">Borçlu üye bulunamadı.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Makbuz Görünümü */}
      {activeReceipt && (
        <div className="fixed inset-0 z-[130] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
             <div className="bg-[#1A237E] p-8 text-center text-white relative">
                <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/20">
                   <Icons.Receipt />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight">Tahsilat Makbuzu</h3>
                <p className="text-[10px] font-black text-blue-200 mt-1 uppercase tracking-widest">Anahtar Parti Başakşehir</p>
             </div>
             
             <div className="p-8 space-y-6">
                <div className="bg-slate-50 p-6 rounded-[2rem] text-center border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Ödenen Tutar</p>
                   <p className="text-4xl font-black text-[#1A237E]">₺{activeReceipt.amount.toLocaleString('tr-TR')}</p>
                   <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase">{activeReceipt.category}</p>
                </div>
                <div className="pt-6 border-t border-dashed border-slate-200 text-center space-y-4">
                   <p className="text-[10px] font-bold text-slate-500 px-4 leading-relaxed italic">
                      "Ödemeniz İdari ve Mali İşler Başkanlığımız tarafından kayıt altına alınmıştır."
                   </p>
                   <div className="space-y-0.5">
                      <p className="text-xs font-black text-[#1A237E] uppercase">Yusuf Enes Koçak</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">İdari ve Mali İşler Başkanı</p>
                   </div>
                </div>
                <div className="flex gap-3 pt-2">
                   <button onClick={() => setActiveReceipt(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest">Kapat</button>
                   <button onClick={() => shareReceiptViaWhatsApp(activeReceipt, members.find(m => m.id === activeReceipt.memberId))} className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase shadow-xl shadow-emerald-100 flex items-center justify-center space-x-2">
                      <Icons.WhatsApp />
                      <span>WhatsApp Gönder</span>
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
