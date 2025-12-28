
import React, { useState, useEffect } from 'react';
import { ViewType, Transaction, Member, AuthState, UserRole } from './types';
import { Icons } from './constants';
import { fetchMembers, fetchTransactions } from './services/supabaseService';
import DashboardView from './views/Dashboard';
import TransactionEntryView from './views/TransactionEntry';
import MemberListView from './views/MemberList';
import MemberProfileView from './views/MemberProfile';

const App: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [auth, setAuth] = useState<AuthState>({ 
    user: null, 
    role: UserRole.SUPER_ADMIN, 
    isAuthenticated: true 
  });
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const mData = await fetchMembers();
      setMembers(mData);
      
      const tData = await fetchTransactions();
      setTransactions(tData);

      // Yusuf Enes Koçak - 0532 377 08 30 (Sabit Yetkili)
      const yusuf = mData.find(m => m.phone === '05323770830');

      const activeUser = yusuf || {
        id: '05323770830',
        name: 'Yusuf Enes Koçak',
        phone: '05323770830',
        role: 'İlçe Başkanı',
        unit: 'İdari ve Mali İşler Başkanı',
        isDuesLiable: false,
        joinDate: '2025-01-01T00:00:00.000Z',
        duesPaid: true,
        neighborhood: 'Başakşehir'
      };

      setAuth({ 
        user: activeUser as Member, 
        role: UserRole.SUPER_ADMIN, 
        isAuthenticated: true 
      });

    } catch (err: any) {
      console.error("Veri yükleme hatası:", err.message);
      setAuth(prev => ({ 
        ...prev, 
        isAuthenticated: true,
        user: prev.user || {
          id: '05323770830',
          name: 'Yusuf Enes Koçak',
          phone: '05323770830',
          role: 'İlçe Başkanı',
          unit: 'İdari ve Mali İşler Başkanı',
          isDuesLiable: false,
          joinDate: '2025-01-01',
          duesPaid: true,
          neighborhood: 'Başakşehir'
        } as Member
      }));
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (!auth.user) return null;

    switch (currentView) {
      case 'dashboard':
        return <DashboardView transactions={transactions} members={members} userRole={auth.role} onRefresh={loadInitialData} />;
      case 'entry':
        return <TransactionEntryView members={members} onRefresh={loadInitialData} setView={setCurrentView} />;
      case 'members':
        return <MemberListView members={members} transactions={transactions} userRole={auth.role} onRefresh={loadInitialData} />;
      case 'profile':
        return <MemberProfileView member={auth.user} transactions={transactions} onLogout={() => {}} />;
      default:
        return <DashboardView transactions={transactions} members={members} userRole={auth.role} onRefresh={loadInitialData} />;
    }
  };

  if (loading) return (
    <div className="h-screen bg-[#1A237E] flex items-center justify-center">
      <div className="text-white text-center animate-pulse">
        <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/20">
          <Icons.Receipt />
        </div>
        <p className="font-black text-xs uppercase tracking-[0.3em]">Mali Karne Denetimi</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-[#F5F5F7] text-slate-900 max-w-md mx-auto border-x border-slate-200 overflow-hidden relative shadow-2xl">
      <header className="shrink-0 bg-[#1A237E] text-white px-5 h-16 flex items-center justify-between shadow-lg z-30">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
            <Icons.Receipt />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight uppercase">Anahtar Parti</h1>
            <p className="text-[9px] text-blue-200 font-bold uppercase tracking-wider">Mali İşler Başkanlığı</p>
          </div>
        </div>
        <button 
          onClick={() => setCurrentView('profile')} 
          className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-400/30 active:scale-90 transition-transform"
        >
          <span className="text-xs font-black text-blue-100 uppercase">YK</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-24 no-scrollbar">
        {renderContent()}
      </main>

      <nav className="shrink-0 h-20 bg-white border-t border-slate-200 flex items-center justify-around px-2 pb-safe sticky bottom-0 z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
        <NavButton active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<Icons.Dashboard />} label="Denetim" />
        <NavButton active={currentView === 'entry'} onClick={() => setCurrentView('entry')} icon={<Icons.Add />} label="İşlem" />
        <NavButton active={currentView === 'members'} onClick={() => setCurrentView('members')} icon={<Icons.Users />} label="Teşkilat" />
        <NavButton active={currentView === 'profile'} onClick={() => setCurrentView('profile')} icon={<Icons.Dashboard />} label="Profil" />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex-1 flex flex-col items-center justify-center h-full space-y-1 transition-all ${active ? 'text-[#1A237E]' : 'text-slate-400 opacity-60'}`}>
    <div className={`p-1.5 rounded-xl transition-all ${active ? 'bg-[#1A237E]/5' : ''}`}>{icon}</div>
    <span className={`text-[10px] font-black tracking-tight ${active ? 'opacity-100' : 'opacity-70'}`}>{label}</span>
  </button>
);

export default App;
