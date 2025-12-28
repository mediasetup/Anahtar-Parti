
import React, { useState } from 'react';
import { KeyRecord, KeyType } from '../types';
import { Icons } from '../constants';

interface InventoryProps {
  keys: KeyRecord[];
  setKeys: React.Dispatch<React.SetStateAction<KeyRecord[]>>;
}

const InventoryView: React.FC<InventoryProps> = ({ keys, setKeys }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newKey, setNewKey] = useState<Partial<KeyRecord>>({ type: KeyType.DOOR });

  const filteredKeys = keys.filter(k => 
    k.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    k.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    const id = (keys.length + 1).toString();
    const now = new Date().toISOString().split('T')[0];
    setKeys([...keys, { ...newKey as KeyRecord, id, lastUpdated: now }]);
    setShowAddModal(false);
    setNewKey({ type: KeyType.DOOR });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bu anahtarı silmek istediğinize emin misiniz?')) {
      setKeys(keys.filter(k => k.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Envanter Yönetimi</h2>
          <p className="text-sm text-slate-500">Mevcut stok ve ürün listesi</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center shadow-lg shadow-blue-200 transition-all"
        >
          <span className="mr-2"><Icons.Plus /></span>
          Yeni Ürün Ekle
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Icons.Search />
          </span>
          <input 
            type="text" 
            placeholder="Ürün adı veya marka ara..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="px-4 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
          <option>Tüm Türler</option>
          {/* Fixed unknown type error by casting to string array */}
          {(Object.values(KeyType) as string[]).map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ürün</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tür</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Stok</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Fiyat</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredKeys.map(key => (
                <tr key={key.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{key.name}</div>
                    <div className="text-xs text-slate-500">{key.brand}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-2 py-1 text-[10px] font-bold rounded bg-slate-100 text-slate-600 uppercase">
                      {key.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`font-mono font-bold ${key.stock < 10 ? 'text-red-500' : 'text-slate-700'}`}>
                      {key.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium">₺{key.price}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDelete(key.id)}
                      className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Icons.Trash />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredKeys.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    Aramanızla eşleşen ürün bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold">Yeni Ürün Ekle</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ürün Adı</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  onChange={(e) => setNewKey({...newKey, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tür</label>
                  <select 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    onChange={(e) => setNewKey({...newKey, type: e.target.value as KeyType})}
                  >
                    {/* Fixed unknown type error by casting to string array */}
                    {(Object.values(KeyType) as string[]).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Marka</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    onChange={(e) => setNewKey({...newKey, brand: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stok Adet</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    onChange={(e) => setNewKey({...newKey, stock: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Birim Fiyat (₺)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    onChange={(e) => setNewKey({...newKey, price: parseInt(e.target.value)})}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-2">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold shadow-sm">Kapat</button>
              <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-100">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
