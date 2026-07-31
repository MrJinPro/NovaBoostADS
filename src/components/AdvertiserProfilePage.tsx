import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  UserCheck, 
  Info, 
  Wallet, 
  Settings, 
  Save, 
  Plus, 
  CheckCircle2, 
  ExternalLink, 
  CreditCard, 
  Globe, 
  Mail, 
  Phone, 
  MapPin, 
  DollarSign, 
  ShieldCheck, 
  ArrowUpRight, 
  RotateCcw, 
  Clock, 
  Bell, 
  Sparkles,
  Layers,
  Upload,
  AlertCircle,
  FileText
} from 'lucide-react';
import { 
  AuthUser, 
  LanguageCode, 
  AdvertiserFullProfile, 
  AdvertiserPaymentMethod, 
  AdvertiserPaymentRecord,
  CurrencyCode 
} from '../types';
import { db, doc, getDoc, setDoc } from '../lib/firebase';

interface AdvertiserProfilePageProps {
  authUser: AuthUser | null;
  onUpdateUser?: (updatedUser: AuthUser) => void;
  currentLang?: LanguageCode;
}

const DEFAULT_PROFILE: AdvertiserFullProfile = {
  company: {
    logoUrl: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&auto=format&fit=crop&q=80',
    name: 'BrandCorp Global Ltd.',
    website: 'https://brandcorp.com',
    country: 'Казахстан',
    city: 'Алматы',
    address: 'пр. Аль-Фараби 77/7, БЦ Esentai Tower',
    email: 'marketing@brandcorp.com',
    phone: '+7 (701) 555-0199'
  },
  contactPerson: {
    firstName: 'Алексей',
    lastName: 'Михайлов',
    position: 'Chief Marketing Officer (CMO)'
  },
  about: {
    description: 'Международная e-commerce платформа и дистрибьютор потребительских товаров. Мы запускаем масштабные медиа-кампании в TikTok LIVE с прямой конверсией в продажи.',
    businessCategory: 'E-Commerce & Ритейл',
    companySize: '51-200 сотрудников',
    socials: {
      website: 'https://brandcorp.com',
      linkedin: 'https://linkedin.com/company/brandcorp',
      instagram: 'https://instagram.com/brandcorp_official',
      telegram: 'https://t.me/brandcorp_media',
      twitter: 'https://x.com/brandcorp'
    }
  },
  finance: {
    balance: 12500,
    currency: 'USD',
    paymentMethods: [
      {
        id: 'pm-1',
        type: 'card',
        label: 'Corporate Visa',
        details: '•••• 4242 (Exp 12/28)',
        isDefault: true
      },
      {
        id: 'pm-2',
        type: 'usdt_trc20',
        label: 'Corporate USDT Wallet',
        details: 'TX9a...8kP2 (TRC-20)',
        isDefault: false
      },
      {
        id: 'pm-3',
        type: 'wire_transfer',
        label: 'Расчетный счет KZT/USD',
        details: 'IBAN: KZ889260000012345678',
        isDefault: false
      }
    ],
    paymentHistory: [
      {
        id: 'tx-101',
        date: '2026-07-28 14:30',
        amount: 5000,
        currency: 'USD',
        type: 'deposit',
        description: 'Пополнение баланса (Corporate Visa)',
        method: 'Visa •••• 4242',
        status: 'completed',
        invoiceNumber: 'INV-2026-0891'
      },
      {
        id: 'tx-102',
        date: '2026-07-25 09:15',
        amount: 2400,
        currency: 'USD',
        type: 'escrow_lock',
        description: 'Заморозка депонирования (Кампания TikTok Summer Sale)',
        method: 'Escrow Lock',
        status: 'completed',
        invoiceNumber: 'INV-2026-0842'
      },
      {
        id: 'tx-103',
        date: '2026-07-18 16:45',
        amount: 10000,
        currency: 'USD',
        type: 'deposit',
        description: 'Банковский свифт-перевод (Wire Transfer)',
        method: 'Bank Wire',
        status: 'completed',
        invoiceNumber: 'INV-2026-0710'
      }
    ]
  },
  settings: {
    notificationsEmail: true,
    notificationsInApp: true,
    autoRenewCampaigns: true,
    timezone: 'UTC+5 (Алматы / Ташкент)'
  }
};

export const AdvertiserProfilePage: React.FC<AdvertiserProfilePageProps> = ({
  authUser,
  onUpdateUser,
  currentLang = 'ru'
}) => {
  const [activeTab, setActiveTab] = useState<'company' | 'contact' | 'about' | 'finance' | 'settings'>('company');
  const [profile, setProfile] = useState<AdvertiserFullProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals for Top Up and Add Payment Method
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<number | ''>(1000);
  const [topUpMethod, setTopUpMethod] = useState<'card' | 'usdt_trc20' | 'wire_transfer'>('card');

  const [showAddMethodModal, setShowAddMethodModal] = useState(false);
  const [newMethodType, setNewMethodType] = useState<'card' | 'usdt_trc20' | 'wire_transfer'>('card');
  const [newMethodLabel, setNewMethodLabel] = useState('');
  const [newMethodDetails, setNewMethodDetails] = useState('');

  // Load from Firestore
  useEffect(() => {
    async function loadAdvertiserProfile() {
      if (!authUser?.id) return;
      setLoading(true);
      try {
        const userRef = doc(db, 'users', authUser.id);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.advertiserProfile) {
            setProfile(data.advertiserProfile as AdvertiserFullProfile);
          } else {
            // Fill with available AuthUser info
            setProfile(prev => ({
              ...prev,
              company: {
                ...prev.company,
                name: authUser.companyName || prev.company.name,
                email: authUser.email || prev.company.email,
                country: authUser.country || prev.company.country
              },
              contactPerson: {
                ...prev.contactPerson,
                firstName: authUser.fullName?.split(' ')[0] || prev.contactPerson.firstName,
                lastName: authUser.fullName?.split(' ')[1] || prev.contactPerson.lastName
              }
            }));
          }
        }
      } catch (err) {
        console.error('Error loading advertiser profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAdvertiserProfile();
  }, [authUser?.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSaveProfile = async () => {
    if (!authUser?.id) {
      showToast('Ошибка: Вы не авторизованы!');
      return;
    }
    setSaving(true);
    try {
      const userRef = doc(db, 'users', authUser.id);
      await setDoc(userRef, {
        advertiserProfile: profile,
        companyName: profile.company.name,
        businessType: profile.about.businessCategory,
        country: profile.company.country,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      if (onUpdateUser && authUser) {
        onUpdateUser({
          ...authUser,
          companyName: profile.company.name,
          businessType: profile.about.businessCategory,
          country: profile.company.country
        });
      }

      showToast('Профиль рекламодателя успешно сохранен!');
    } catch (err) {
      console.error('Error saving profile:', err);
      showToast('Ошибка при сохранении профиля.');
    } finally {
      setSaving(false);
    }
  };

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = typeof topUpAmount === 'number' ? topUpAmount : Number(topUpAmount);
    if (!amountNum || amountNum <= 0) return;

    const newRecord: AdvertiserPaymentRecord = {
      id: `tx-${Date.now()}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      amount: amountNum,
      currency: profile.finance.currency,
      type: 'deposit',
      description: `Пополнение баланса (${topUpMethod === 'card' ? 'Банковская карта' : topUpMethod === 'usdt_trc20' ? 'USDT TRC-20' : 'Wire Transfer'})`,
      method: topUpMethod === 'card' ? 'Visa / Mastercard' : topUpMethod === 'usdt_trc20' ? 'USDT TRC-20 Wallet' : 'Bank Wire',
      status: 'completed',
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`
    };

    setProfile(prev => ({
      ...prev,
      finance: {
        ...prev.finance,
        balance: prev.finance.balance + amountNum,
        paymentHistory: [newRecord, ...prev.finance.paymentHistory]
      }
    }));

    setShowTopUpModal(false);
    showToast(`Баланс успешно пополнен на +$${amountNum.toLocaleString()}!`);
  };

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMethodLabel || !newMethodDetails) return;

    const newMethod: AdvertiserPaymentMethod = {
      id: `pm-${Date.now()}`,
      type: newMethodType,
      label: newMethodLabel,
      details: newMethodDetails,
      isDefault: profile.finance.paymentMethods.length === 0
    };

    setProfile(prev => ({
      ...prev,
      finance: {
        ...prev.finance,
        paymentMethods: [...prev.finance.paymentMethods, newMethod]
      }
    }));

    setNewMethodLabel('');
    setNewMethodDetails('');
    setShowAddMethodModal(false);
    showToast('Новый способ оплаты успешно добавлен!');
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-cyan-500 text-slate-950 font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-slate-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Profile Header Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-8 shadow-2xl">
        <div className="absolute -right-12 -bottom-12 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -top-12 w-60 h-60 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative group">
              <img 
                src={profile.company.logoUrl || 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&auto=format&fit=crop&q=80'} 
                alt="Logo" 
                className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-500/30 shadow-xl bg-slate-900"
              />
              <span className="absolute -bottom-1 -right-1 p-1.5 bg-cyan-500 text-slate-950 rounded-lg shadow-md" title="Верифицированный Бренд">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-white">{profile.company.name || 'Компания Рекламодателя'}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
                  Бренд
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <span>{profile.about.businessCategory}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  {profile.company.city}, {profile.company.country}
                </span>
              </p>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                <span className="text-slate-300 font-semibold">{profile.contactPerson.firstName} {profile.contactPerson.lastName}</span>
                <span className="text-slate-500">({profile.contactPerson.position})</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="px-5 py-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
              <div>
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Баланс Депозита</p>
                <p className="text-xl font-black text-emerald-400">${profile.finance.balance.toLocaleString()}</p>
              </div>
              <button
                onClick={() => setShowTopUpModal(true)}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition-all shadow-lg shadow-emerald-500/20"
              >
                <Plus className="w-4 h-4" />
                <span>Пополнить</span>
              </button>
            </div>

            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Сохранение...' : 'Сохранить изменения'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs (ТЗ №3: Компания, Контактное лицо, Информация, Финансы, Настройки) */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('company')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'company' 
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. Компания</span>
        </button>

        <button
          onClick={() => setActiveTab('contact')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'contact' 
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>2. Контактное лицо</span>
        </button>

        <button
          onClick={() => setActiveTab('about')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'about' 
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Info className="w-4 h-4" />
          <span>3. Информация</span>
        </button>

        <button
          onClick={() => setActiveTab('finance')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'finance' 
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>4. Финансы</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'settings' 
              ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' 
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>5. Настройки</span>
        </button>
      </div>

      {/* TAB 1: КОМПАНИЯ */}
      {activeTab === 'company' && (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Building2 className="w-6 h-6 text-cyan-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Реквизиты и данные компании</h3>
              <p className="text-xs text-slate-400">Укажите юридическую и контактную информацию для формирования актов и контрактов.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Logo URL */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Логотип Компании (URL изображения)</span>
              </label>
              <div className="flex gap-4 items-center">
                <img 
                  src={profile.company.logoUrl || 'https://via.placeholder.com/150'} 
                  alt="Preview" 
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-700 bg-slate-950"
                />
                <input
                  type="text"
                  value={profile.company.logoUrl}
                  onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, logoUrl: e.target.value } }))}
                  placeholder="https://example.com/logo.png"
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Название Компании / Юрлицо *</label>
              <input
                type="text"
                value={profile.company.name}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, name: e.target.value } }))}
                placeholder="ТОО / ООО BrandCorp Global"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Website */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>Веб-сайт Компании</span>
              </label>
              <input
                type="text"
                value={profile.company.website}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, website: e.target.value } }))}
                placeholder="https://brandcorp.com"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Country */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Страна Регистрации</label>
              <input
                type="text"
                value={profile.company.country}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, country: e.target.value } }))}
                placeholder="Казахстан, ОАЭ, Узбекистан, Кыргызстан..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* City */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Город</label>
              <input
                type="text"
                value={profile.company.city}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, city: e.target.value } }))}
                placeholder="Алматы, Астана, Ташкент..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Address */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Юридический / Фактический Адрес</span>
              </label>
              <input
                type="text"
                value={profile.company.address}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, address: e.target.value } }))}
                placeholder="пр. Аль-Фараби 77/7, БЦ Esentai Tower, 12 этаж"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span>Рабочий Email Компании</span>
              </label>
              <input
                type="email"
                value={profile.company.email}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, email: e.target.value } }))}
                placeholder="marketing@company.com"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-cyan-400" />
                <span>Контактный Телефон</span>
              </label>
              <input
                type="text"
                value={profile.company.phone}
                onChange={(e) => setProfile(prev => ({ ...prev, company: { ...prev.company, phone: e.target.value } }))}
                placeholder="+7 (701) 000-0000"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: КОНТАКТНОЕ ЛИЦО */}
      {activeTab === 'contact' && (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <UserCheck className="w-6 h-6 text-cyan-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Данные контактного лица</h3>
              <p className="text-xs text-slate-400">Представитель компании, уполномоченный вести переговоры и утверждать акты.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* First Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Имя *</label>
              <input
                type="text"
                value={profile.contactPerson.firstName}
                onChange={(e) => setProfile(prev => ({ ...prev, contactPerson: { ...prev.contactPerson, firstName: e.target.value } }))}
                placeholder="Алексей"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Last Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Фамилия *</label>
              <input
                type="text"
                value={profile.contactPerson.lastName}
                onChange={(e) => setProfile(prev => ({ ...prev, contactPerson: { ...prev.contactPerson, lastName: e.target.value } }))}
                placeholder="Михайлов"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>

            {/* Position */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Должность в Компании</label>
              <input
                type="text"
                value={profile.contactPerson.position}
                onChange={(e) => setProfile(prev => ({ ...prev, contactPerson: { ...prev.contactPerson, position: e.target.value } }))}
                placeholder="CMO / Руководитель отдела рекламы"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 flex items-start gap-3">
            <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Электронная подпись контрактов</p>
              <p className="text-slate-400 mt-0.5">Указанное контактное лицо будет автоматически проставляться в двухсторонних смарт-контрактах платформы при согласовании стримеров.</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ИНФОРМАЦИЯ */}
      {activeTab === 'about' && (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Info className="w-6 h-6 text-cyan-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Информация о бизнесе и соцсети</h3>
              <p className="text-xs text-slate-400">Данные видны стримерам при подаче заявок на ваши рекламные кампании.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Business Category */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Категория Бизнеса</label>
              <select
                value={profile.about.businessCategory}
                onChange={(e) => setProfile(prev => ({ ...prev, about: { ...prev.about, businessCategory: e.target.value } }))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              >
                <option value="E-Commerce & Ритейл">E-Commerce & Ритейл</option>
                <option value="Сеть Кафе & Ресторанов">Сеть Кафе & Ресторанов</option>
                <option value="Автосалон & Экспорт авто">Автосалон & Экспорт авто</option>
                <option value="Мобильное Приложение & IT">Мобильное Приложение & IT</option>
                <option value="Одежда & Мода / Красота">Одежда & Мода / Красота</option>
                <option value="Финансы & Банкинг">Финансы & Банкинг</option>
                <option value="Образование & Курсы">Образование & Курсы</option>
                <option value="Игры & Киберспорт">Игры & Киберспорт</option>
                <option value="Локальные Услуги">Локальные Услуги</option>
              </select>
            </div>

            {/* Company Size */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">Размер Компании</label>
              <select
                value={profile.about.companySize}
                onChange={(e) => setProfile(prev => ({ ...prev, about: { ...prev.about, companySize: e.target.value } }))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              >
                <option value="1-10 сотрудников">1-10 сотрудников (Стартап / Малый бизнес)</option>
                <option value="11-50 сотрудников">11-50 сотрудников (Растущий бизнес)</option>
                <option value="51-200 сотрудников">51-200 сотрудников (Средний бизнес)</option>
                <option value="201-500 сотрудников">201-500 сотрудников (Крупная компания)</option>
                <option value="500+ сотрудников">500+ сотрудников (Международный холдинг)</option>
              </select>
            </div>

            {/* Description */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-slate-300">Описание Компании & Направления деятельности</label>
              <textarea
                rows={4}
                value={profile.about.description}
                onChange={(e) => setProfile(prev => ({ ...prev, about: { ...prev.about, description: e.target.value } }))}
                placeholder="Расскажите стримерам о вашей продукции, ценностях бренда и преимуществе работы с вашей компанией..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              />
            </div>
          </div>

          {/* Social Links Sub-block */}
          <div className="pt-4 border-t border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>Ссылки на Социальные Сети & Ресурсы</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 font-mono">LinkedIn:</span>
                <input
                  type="text"
                  value={profile.about.socials.linkedin || ''}
                  onChange={(e) => setProfile(prev => ({
                    ...prev,
                    about: {
                      ...prev.about,
                      socials: { ...prev.about.socials, linkedin: e.target.value }
                    }
                  }))}
                  placeholder="https://linkedin.com/company/brand"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 font-mono">Instagram:</span>
                <input
                  type="text"
                  value={profile.about.socials.instagram || ''}
                  onChange={(e) => setProfile(prev => ({
                    ...prev,
                    about: {
                      ...prev.about,
                      socials: { ...prev.about.socials, instagram: e.target.value }
                    }
                  }))}
                  placeholder="https://instagram.com/brand_official"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 font-mono">Telegram Канал / Бот:</span>
                <input
                  type="text"
                  value={profile.about.socials.telegram || ''}
                  onChange={(e) => setProfile(prev => ({
                    ...prev,
                    about: {
                      ...prev.about,
                      socials: { ...prev.about.socials, telegram: e.target.value }
                    }
                  }))}
                  placeholder="https://t.me/brand_channel"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-slate-400 font-mono">Twitter / X:</span>
                <input
                  type="text"
                  value={profile.about.socials.twitter || ''}
                  onChange={(e) => setProfile(prev => ({
                    ...prev,
                    about: {
                      ...prev.about,
                      socials: { ...prev.about.socials, twitter: e.target.value }
                    }
                  }))}
                  placeholder="https://x.com/brand"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ФИНАНСЫ */}
      {activeTab === 'finance' && (
        <div className="space-y-8">
          
          {/* Balance & Overview */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest">
                <Wallet className="w-4 h-4" />
                <span>Депозитарный счет рекламодателя</span>
              </div>
              <h3 className="text-3xl font-black text-white mt-1">
                ${profile.finance.balance.toLocaleString()} <span className="text-sm font-semibold text-slate-400">{profile.finance.currency}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Средства зарезервированы под активные и будущие смарт-контракты с авторами.</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowTopUpModal(true)}
                className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-xl shadow-emerald-500/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Пополнить Баланс</span>
              </button>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <CreditCard className="w-6 h-6 text-cyan-400" />
                <div>
                  <h3 className="text-lg font-bold text-white">Способы Оплаты & Реквизиты</h3>
                  <p className="text-xs text-slate-400">Привязать карты, кошельки USDT TRC20 или расчетный счет для счета на оплату.</p>
                </div>
              </div>

              <button
                onClick={() => setShowAddMethodModal(true)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs flex items-center gap-1.5 transition-all border border-slate-700"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить Реквизит</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {profile.finance.paymentMethods.map((pm) => (
                <div key={pm.id} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 relative group hover:border-cyan-500/40 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2 rounded-xl bg-slate-900 text-cyan-400 border border-slate-800">
                      {pm.type === 'card' ? <CreditCard className="w-4 h-4" /> : pm.type === 'usdt_trc20' ? <DollarSign className="w-4 h-4 text-emerald-400" /> : <Building2 className="w-4 h-4 text-indigo-400" />}
                    </span>
                    {pm.isDefault && (
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">Основной</span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white">{pm.label}</h4>
                  <p className="text-xs font-mono text-slate-400 mt-1">{pm.details}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Payment History */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-cyan-400" />
                <div>
                  <h3 className="text-lg font-bold text-white">История Платежей & Депонирования</h3>
                  <p className="text-xs text-slate-400">Журнал пополнений, заморозки счета и закрывающих документов.</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase">
                    <th className="pb-3 font-semibold">Дата & Инвойс</th>
                    <th className="pb-3 font-semibold">Описание</th>
                    <th className="pb-3 font-semibold">Способ</th>
                    <th className="pb-3 font-semibold">Сумма</th>
                    <th className="pb-3 font-semibold text-right">Статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {profile.finance.paymentHistory.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4">
                        <p className="font-bold text-slate-200">{rec.date}</p>
                        <p className="text-[10px] font-mono text-cyan-400 mt-0.5">{rec.invoiceNumber || 'INV-2026'}</p>
                      </td>
                      <td className="py-4">
                        <p className="text-slate-300">{rec.description}</p>
                      </td>
                      <td className="py-4 font-mono text-slate-400">{rec.method}</td>
                      <td className="py-4">
                        <span className={`font-black ${rec.type === 'deposit' ? 'text-emerald-400' : 'text-slate-300'}`}>
                          {rec.type === 'deposit' ? '+' : '-'}${rec.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                          Исполнен
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: НАСТРОЙКИ */}
      {activeTab === 'settings' && (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Settings className="w-6 h-6 text-cyan-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Настройки Аккаунта Рекламодателя</h3>
              <p className="text-xs text-slate-400">Управление уведомлениями, автопродлением и региональными параметрами.</p>
            </div>
          </div>

          <div className="space-y-6 max-w-3xl">
            {/* Email Notifications */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-cyan-400" />
                  <span>Уведомления по Email & Telegram</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">Получать оповещения о новых заявках стримеров, сдачах отчетов и выписках.</p>
              </div>
              <input
                type="checkbox"
                checked={profile.settings.notificationsEmail}
                onChange={(e) => setProfile(prev => ({
                  ...prev,
                  settings: { ...prev.settings, notificationsEmail: e.target.checked }
                }))}
                className="w-5 h-5 accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Auto Renew Campaigns */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-indigo-400" />
                  <span>Автоматическое Продление Кампаний</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">Автоматически перезапускать кампанию при достижении лимита стримов при наличии баланса.</p>
              </div>
              <input
                type="checkbox"
                checked={profile.settings.autoRenewCampaigns}
                onChange={(e) => setProfile(prev => ({
                  ...prev,
                  settings: { ...prev.settings, autoRenewCampaigns: e.target.checked }
                }))}
                className="w-5 h-5 accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Timezone */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Часовой Пояс Компании</span>
              </label>
              <select
                value={profile.settings.timezone}
                onChange={(e) => setProfile(prev => ({
                  ...prev,
                  settings: { ...prev.settings, timezone: e.target.value }
                }))}
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
              >
                <option value="UTC+5 (Алматы / Ташкент)">UTC+5 (Алматы, Астана, Ташкент)</option>
                <option value="UTC+3 (Москва / Стамбул / Дубай)">UTC+3 (Москва, Стамбул, Эр-Рияд)</option>
                <option value="UTC+4 (Дубай / Баку)">UTC+4 (Дубай, Баку, Тбилиси)</option>
                <option value="UTC+0 (Лондон / Гринвич)">UTC+0 (Лондон, Лиссабон)</option>
                <option value="UTC-5 (Нью-Йорк / Восточное время)">UTC-5 (Нью-Йорк, Торонто)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TOP UP BALANCE */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-400" />
                <span>Пополнение Депозита</span>
              </h3>
              <button 
                onClick={() => setShowTopUpModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTopUpSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Сумма пополнения (USD)</label>
                <input
                  type="number"
                  required
                  min={10}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm font-bold focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Способ Пополнения</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTopUpMethod('card')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 ${
                      topUpMethod === 'card' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Карта</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTopUpMethod('usdt_trc20')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 ${
                      topUpMethod === 'usdt_trc20' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>USDT TRC20</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTopUpMethod('wire_transfer')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 ${
                      topUpMethod === 'wire_transfer' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Инвойс</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 transition-all mt-4"
              >
                Подтвердить Оплату
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PAYMENT METHOD */}
      {showAddMethodModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-cyan-400" />
                <span>Добавить Способ Оплаты</span>
              </h3>
              <button 
                onClick={() => setShowAddMethodModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPaymentMethod} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Тип Реквизита</label>
                <select
                  value={newMethodType}
                  onChange={(e) => setNewMethodType(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                >
                  <option value="card">Банковская Корпоративная Карта</option>
                  <option value="usdt_trc20">USDT TRC20 Корпоративный Кошелек</option>
                  <option value="wire_transfer">Расчетный Счет Компании (IBAN)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Название / Назначение</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Corporate Visa или USDT Primary Wallet"
                  value={newMethodLabel}
                  onChange={(e) => setNewMethodLabel(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Номер / Адрес / IBAN (Маскированный)</label>
                <input
                  type="text"
                  required
                  placeholder="•••• 1234 или TX9a...8kP2 или IBAN KZ..."
                  value={newMethodDetails}
                  onChange={(e) => setNewMethodDetails(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-cyan-500 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-xl shadow-cyan-500/20 transition-all mt-4"
              >
                Сохранить Реквизит
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
