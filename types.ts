
export enum TransactionType {
  INCOME = 'GELİR',
  EXPENSE = 'GİDER'
}

export enum FinancialCategory {
  DUES = 'Aidat',
  DONATION = 'Bağış',
  RENT = 'Kira',
  BROCHURE = 'Broşür/Materyal',
  FIELD = 'Saha Çalışması',
  CATERING = 'İkram/Organizasyon',
  UTILITIES = 'Fatura',
  OTHER = 'Diğer'
}

/**
 * Added to support category filtering in Transactions view
 */
export enum IncomeCategory {
  DUES = 'Aidat',
  DONATION = 'Bağış'
}

/**
 * Added to support category filtering in Transactions view
 */
export enum ExpenseCategory {
  RENT = 'Kira',
  BROCHURE = 'Broşür/Materyal',
  FIELD = 'Saha Çalışması',
  CATERING = 'İkram/Organizasyon',
  UTILITIES = 'Fatura',
  OTHER = 'Diğer'
}

export const TEŞKİLAT_BİRİMLERİ = [
  'İlçe Başkanı',
  'İlçe Sekreteri',
  'Teşkilat Başkanı',
  'Siyasi ve Hukuki İşler Başkanı',
  'Seçim İşleri Başkanı',
  'Tanıtım ve Medya Başkanı',
  'Sosyal Politikalar Başkanı',
  'Yerel Yönetimler Başkanı',
  'Ekonomi İşleri Başkanı',
  'Sivil Toplum ve Halkla İlişkiler Başkanı',
  'Mali ve İdari İşler Başkanı',
  'AR-GE ve Eğitim Başkanı',
  'İnsan Hakları Başkanı',
  'Çevre Şehir ve Kültür Başkanı',
  'Bilgi ve İletişim Teknolojileri Başkanı',
  'Dış İlişkiler Başkanı',
  'Kadın Kolları Başkanı',
  'Gençlik Kolları Başkanı',
  'İlçe Yönetim Kurulu Üyesi',
  'Mahalle Başkanı',
  'Sandık Kurulu Üyesi',
  'Üye'
];

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  MANAGER = 'MANAGER',
  MEMBER = 'MEMBER'
}

/**
 * Added to support member roles in organizational views
 */
export enum Role {
  MEMBER = 'Üye',
  PRESIDENT = 'Başkan',
  SECRETARY = 'Sekreter'
}

/**
 * Added to support organizational unit tracking
 */
export enum OrgUnit {
  MAIN = 'Ana Kademe',
  YOUTH = 'Gençlik Kolları',
  WOMEN = 'Kadın Kolları',
  MEMBER = 'Üye'
}

/**
 * Added to support inventory management views
 */
export enum KeyType {
  DOOR = 'Kapı',
  CAR = 'Araç',
  SAFE = 'Kasa',
  OTHER = 'Diğer'
}

/**
 * Added to support inventory management views
 */
export interface KeyRecord {
  id: string;
  name: string;
  brand: string;
  type: KeyType;
  stock: number;
  price: number;
  lastUpdated: string;
}

/**
 * Added to support customer directory views
 */
export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  lastService: string;
  totalSpent: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description: string;
  memberId?: string; // GSM
  donorName?: string;
  donorPhone?: string;
  kimeOdendi?: string;
  birim?: string;
  processedBy?: string;
  /**
   * Added to support detailed data entry and Supabase integration
   */
  donorIdNumber?: string;
  receiptImage?: string;
}

export interface Member {
  id: string; // GSM
  name: string;
  phone: string;
  unit: string;
  role: string;
  isDuesLiable: boolean;
  joinDate: string;
  duesPaid: boolean;
  neighborhood: string;
}

export type ViewType = 'dashboard' | 'entry' | 'members' | 'profile';

export interface AuthState {
  user: Member | null;
  role: UserRole;
  isAuthenticated: boolean;
}
