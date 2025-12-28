
import React, { useState } from 'react';
import { Transaction, TransactionType, IncomeCategory, ExpenseCategory, Member, FinancialCategory } from '../types';
import { Icons } from '../constants';

interface TransactionsProps {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  members: Member[];
}

const TransactionsView: React.FC<TransactionsProps> = ({ transactions, setTransactions, members }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.INCOME);
  const [category, setCategory] = useState<string>(IncomeCategory.DONATION);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [memberId, setMemberId] = useState<string>('');
  const [showReceipt, setShowReceipt] = useState<Transaction | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      category: category as FinancialCategory,
      amount: parseFloat(amount),
      date: new Date().toISOString().split('T')[0],
      description,
      memberId: type === TransactionType.INCOME ? memberId : undefined
    };

    setTransactions([newTx, ...transactions]);
    if (type === TransactionType.INCOME) setShowReceipt(newTx);
    
    // Reset form
    setAmount('');
    setDescription('');
    setMemberId('');
  };

  return (
    <div className="p-5 space-y-6">
      <h2 className="text-xl font-bold">Yeni Veri Girişi</h2>
      
      {/* Type Selector */}
      <div className="flex p-1 bg-slate-100 rounded-2xl">
        <button 
          onClick={() => { setType(TransactionType.INCOME); setCategory(IncomeCategory.DONATION); }}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === TransactionType.INCOME ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}
        >
          GELİR (Giriş)
        </button>
        <button 
          onClick={() => { setType(TransactionType.EXPENSE); setCategory(ExpenseCategory.RENT); }}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === TransactionType.EXPENSE ? 'bg-white text-red-600 shadow-sm' : 'text-slate-400'}`}
        >
          GİDER (Çıkış)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 px-1">Kategori</label>
          <select 
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {type === TransactionType.INCOME ? (
              (Object.values(IncomeCategory) as string[]).map(c => <option key={c} value={c}>{c}</option>)
            ) : (
              (Object.values(ExpenseCategory) as string[]).map(c => <option key={c} value={c}>{c}</option>)
            )}
          </select>
        </div>

        {type === TransactionType.INCOME && category === IncomeCategory.DUES && (
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 px-1">Üye Seçimi</label>
            <select 
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
            >
              <option value="">Üye Seçiniz</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 px-1">Miktar (₺)</label>
          <input 
            type="number" 
            placeholder="0.00"
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 px-1">Açıklama</label>
          <textarea 
            placeholder="İşlem detayı..."
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 h-24"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button 
          type="submit"
          className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all active:scale-95 ${
            type === TransactionType.INCOME ? 'bg-green-600 text-white shadow-green-200' : 'bg-red-600 text-white shadow-red-200'
          }`}
        >
          {type === TransactionType.INCOME ? 'Tahsilat Kaydet' : 'Harcama Kaydet'}
        </button>
      </form>

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xs rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in duration-200">
            <div className="bg-blue-600 p-6 text-white text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <Icons.Receipt />
              </div>
              <h3 className="font-bold text-lg leading-tight">Tahsilat Makbuzu</h3>
              <p className="text-[10px] text-blue-100 uppercase font-bold mt-1">Anahtar Parti Başakşehir</p>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Tarih:</span>
                <span className="font-bold">{showReceipt.date}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Kategori:</span>
                <span className="font-bold">{showReceipt.category}</span>
              </div>
              <div className="flex flex-col border-b border-slate-100 pb-2">
                <span className="text-slate-400 mb-1">Açıklama:</span>
                <span className="font-medium text-xs">{showReceipt.description}</span>
              </div>
              <div className="pt-2 text-center">
                <span className="text-slate-400 block text-[10px] uppercase font-bold mb-1">Ödeme Tutarı</span>
                <span className="text-3xl font-black text-blue-600 tracking-tighter">₺{showReceipt.amount}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl text-[10px] text-slate-500 italic text-center">
                Bu dijital makbuz Anahtar Parti Başakşehir İlçe Başkanlığı tarafından otomatik olarak üretilmiştir.
              </div>
            </div>
            <div className="p-4 bg-slate-50 flex gap-2">
              <button onClick={() => setShowReceipt(null)} className="flex-1 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold shadow-sm">Kapat</button>
              <button className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-100">Paylaş (PDF)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsView;
