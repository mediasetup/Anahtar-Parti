
import React from 'react';
import { Customer } from '../types';
import { Icons } from '../constants';

interface CustomersProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
}

const CustomersView: React.FC<CustomersProps> = ({ customers, setCustomers }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:items-start justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Müşteri Rehberi</h2>
        <p className="text-sm text-slate-500">Sadık müşterileriniz ve hizmet geçmişi</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {customers.map(customer => (
          <div key={customer.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                  {customer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{customer.name}</h4>
                  <p className="text-xs text-slate-500">{customer.phone}</p>
                </div>
              </div>
              <button className="text-slate-300 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-2 text-sm">
                <svg className="w-4 h-4 text-slate-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <span className="text-slate-600">{customer.address}</span>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="text-xs">
                  <span className="text-slate-400 block uppercase font-semibold">Son Hizmet</span>
                  <span className="text-slate-700 font-medium">{customer.lastService}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block uppercase font-semibold text-[10px]">Toplam Harcama</span>
                  <span className="text-blue-600 font-bold">₺{customer.totalSpent}</span>
                </div>
              </div>
            </div>
            
            <button className="w-full mt-4 py-2 rounded-xl bg-slate-50 text-slate-600 text-xs font-semibold hover:bg-slate-100 transition-colors">
              Hizmet Kaydı Oluştur
            </button>
          </div>
        ))}

        {/* Add Customer Placeholder */}
        <button className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all min-h-[200px]">
          <div className="p-3 bg-slate-50 rounded-full mb-3">
             <Icons.Plus />
          </div>
          <span className="text-sm font-semibold">Yeni Müşteri Ekle</span>
        </button>
      </div>
    </div>
  );
};

export default CustomersView;
