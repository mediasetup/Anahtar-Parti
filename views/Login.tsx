
import React, { useState } from 'react';
import { Member, UserRole } from '../types';

interface LoginProps {
  onLogin: (phone: string, role: UserRole, user: Member) => void;
  members: Member[];
}

const LoginView: React.FC<LoginProps> = ({ onLogin, members }) => {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    const user = members.find(m => m.phone.replace(/\D/g, '') === cleanPhone);

    if (user) {
      // Örnek Rol Mantığı: İlçe Başkanı SUPER_ADMIN, diğerleri MANAGER
      const role = user.role.includes('Başkanı') ? UserRole.SUPER_ADMIN : UserRole.MANAGER;
      onLogin(cleanPhone, role, user);
    } else {
      setError("Bu numara sistemde kayıtlı değil.");
    }
  };

  return (
    <div className="h-screen bg-[#1A237E] flex flex-col items-center justify-center px-8 text-white relative">
      <div className="z-10 w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto border border-white/20">
            <svg className="w-10 h-10 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black tracking-tighter uppercase">Anahtar Parti Portal</h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input 
              type="tel" 
              placeholder="Telefon Numaranız" 
              className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-center text-lg font-black placeholder:text-white/30"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-rose-400 text-xs text-center font-bold">{error}</p>}
          <button type="submit" className="w-full py-5 bg-white text-[#1A237E] rounded-2xl font-black text-sm uppercase shadow-2xl">Giriş Yap</button>
        </form>
      </div>
    </div>
  );
};

export default LoginView;
