
import { createClient } from '@supabase/supabase-js';
import { Member, Transaction, TransactionType } from '../types';

const SUPABASE_URL = 'https://xakzoscjiidexwanwfvz.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhha3pvc2NqaWlkZXh3YW53ZnZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NjIzOTgsImV4cCI6MjA4MjQzODM5OH0.kTT9WTlC11IMgHRtS-Y-AiWxsMQM3h5ok-Ujg3DgNl0';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const fetchMembers = async (): Promise<Member[]> => {
  try {
    const { data, error } = await supabase.from('users').select('*').order('ad_soyad');
    if (error) throw error;
    
    return (data || []).map(m => ({
      id: m.gsm,
      name: m.ad_soyad || 'İsimsiz Üye',
      phone: m.gsm || '',
      role: m.rol || 'Parti Üyesi',
      unit: m.teskilat_birimi || 'Birim Yok',
      isDuesLiable: m.aidat_yukumlusu === true,
      joinDate: m.kayit_tarihi || new Date().toISOString(),
      duesPaid: false,
      neighborhood: m.mahalle || 'Başakşehir'
    }));
  } catch (err) {
    console.error("fetchMembers error:", err);
    return [];
  }
};

export const createMember = async (member: Partial<Member>) => {
  const { error } = await supabase.from('users').insert([{
    gsm: member.phone,
    ad_soyad: member.name,
    rol: member.role,
    teskilat_birimi: member.unit,
    aidat_yukumlusu: member.isDuesLiable === true,
    kayit_tarihi: new Date().toISOString(),
    mahalle: member.neighborhood || 'Başakşehir'
  }]);
  if (error) throw error;
};

export const deleteMember = async (gsm: string) => {
  const { error } = await supabase.from('users').delete().eq('gsm', gsm);
  if (error) throw error;
};

export const updateMember = async (oldGsm: string, updates: Partial<Member>) => {
  const { error } = await supabase
    .from('users')
    .update({
      ad_soyad: updates.name,
      gsm: updates.phone,
      teskilat_birimi: updates.unit,
      rol: updates.role,
      aidat_yukumlusu: updates.isDuesLiable === true
    })
    .eq('gsm', oldGsm);
  if (error) throw error;
};

export const fetchTransactions = async (): Promise<Transaction[]> => {
  try {
    const { data: aidatData, error: aidatError } = await supabase
      .from('aidatlar')
      .select('*, users(ad_soyad)')
      .order('tarih', { ascending: false });

    const { data: giderData, error: giderError } = await supabase
      .from('giderler')
      .select('*')
      .order('tarih', { ascending: false });

    if (aidatError || giderError) throw aidatError || giderError;

    const incomes: Transaction[] = (aidatData || []).map(t => ({
      id: t.id.toString(),
      type: TransactionType.INCOME,
      category: t.kategori || 'Aidat',
      amount: parseFloat(t.tutar || 0),
      date: t.tarih || new Date().toISOString(),
      description: t.aciklama || '',
      memberId: t.gsm,
      donorName: t.users?.ad_soyad || `Bilinmeyen (${t.gsm})`,
      makbuzUrl: t.makbuz_url,
      processedBy: t.islem_yapan || 'Yusuf Enes Koçak'
    }));

    const expenses: Transaction[] = (giderData || []).map(t => ({
      id: t.id.toString(),
      type: TransactionType.EXPENSE,
      category: t.kategori || 'Genel Gider',
      amount: parseFloat(t.tutar || 0),
      date: t.tarih || new Date().toISOString(),
      description: t.aciklama || '',
      receiptUrl: t.makbuz_url,
      kimeOdendi: t.kime_odendi,
      faaliyetTuru: t.faaliyet_turu,
      birim: t.birim,
      processedBy: t.islem_yapan || 'Yusuf Enes Koçak'
    }));

    return [...incomes, ...expenses].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  } catch (err) {
    console.error("fetchTransactions error:", err);
    return [];
  }
};

export const deleteTransaction = async (tx: Transaction) => {
  const table = tx.type === TransactionType.INCOME ? 'aidatlar' : 'giderler';
  const { error } = await supabase
    .from(table)
    .delete()
    .eq('id', parseInt(tx.id));
  if (error) throw error;
};
