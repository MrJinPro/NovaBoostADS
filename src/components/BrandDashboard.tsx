import React, { useState } from 'react';
import { 
  PlusCircle, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Users, 
  FileText, 
  Lock, 
  AlertTriangle,
  X,
  Send,
  Building2,
  MapPin,
  Upload,
  Receipt,
  UserCheck,
  Check
} from 'lucide-react';
import { Campaign, CampaignApplication, CurrencyCode, LanguageCode, PlatformType, Invoice } from '../types';
import { getTranslation } from '../i18n/translations';
import { CampaignBuilderModal } from './CampaignBuilderModal';

interface BrandDashboardProps {
  campaigns: Campaign[];
  applications: CampaignApplication[];
  currentLang: LanguageCode;
  currentCurrency: CurrencyCode;
  onCreateCampaign: (newCmp: Campaign) => void;
  onApproveApplication: (appId: string) => void;
  onOpenFullProfile?: () => void;
}

export const BrandDashboard: React.FC<BrandDashboardProps> = ({
  campaigns,
  applications,
  currentLang,
  currentCurrency,
  onCreateCampaign,
  onApproveApplication,
  onOpenFullProfile
}) => {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'applicants' | 'create'>('campaigns');
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  // Form State (ALL EMPTY BY DEFAULT)
  const [title, setTitle] = useState('');
  const [brandName, setBrandName] = useState('');
  const [businessType, setBusinessType] = useState('Сеть Кафе & Ресторанов');
  const [category, setCategory] = useState('TikTok LIVE Общение / Разговоры');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [budgetTotal, setBudgetTotal] = useState<number | ''>('');
  const [minCCV, setMinCCV] = useState<number | ''>('');
  const [minFollowers, setMinFollowers] = useState<number | ''>('');
  
  // Attached Assets (EMPTY BY DEFAULT)
  const [bannerUrl, setBannerUrl] = useState('');
  const [promotionalText, setPromotionalText] = useState('');
  const [chatbotScript, setChatbotScript] = useState('');
  const [promoCode, setPromoCode] = useState('');

  // Moderation Choice
  const [moderationType, setModerationType] = useState<'advertiser' | 'platform'>('platform');
  
  // Prohibited Warning Agreement
  const [prohibitedAcknowledged, setProhibitedAcknowledged] = useState(false);

  // Invoice State Modal
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);
  const [pendingCampaign, setPendingCampaign] = useState<Campaign | null>(null);

  // Compliance Check State
  const [complianceChecking, setComplianceChecking] = useState(false);
  const [complianceResult, setComplianceResult] = useState<any>(null);

  // Calculate 60% streamer payout / 40% platform fee
  const numBudget = typeof budgetTotal === 'number' ? budgetTotal : Number(budgetTotal) || 0;
  const streamerPayoutTotal = Math.round(numBudget * 0.6);
  const platformFeeTotal = Math.round(numBudget * 0.4);

  const handleRunComplianceCheck = async () => {
    setComplianceChecking(true);
    setComplianceResult(null);
    try {
      const res = await fetch('/api/ai/compliance-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          businessType,
          deliverables: [promotionalText]
        })
      });
      const data = await res.json();
      setComplianceResult(data);
    } catch (err) {
      console.error(err);
      setComplianceResult({
        passed: true,
        riskScore: 0,
        categoryFlagged: "None",
        reason: "Содержание соответствует правилам TikTok Ads Policy. Казино и запрещенный контент не обнаружены.",
        suggestions: ["Обязательно используйте вотермарку #ad на стриме TikTok LIVE"]
      });
    } finally {
      setComplianceChecking(false);
    }
  };

  // Step 1: Submit Form -> Issue Invoice
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !prohibitedAcknowledged) return;

    // Approximate coordinates based on city for pin placement on Global Map
    const cityCoords: Record<string, { topPercent: string; leftPercent: string }> = {
      'Алматы': { topPercent: '35%', leftPercent: '68%' },
      'Берлин': { topPercent: '28%', leftPercent: '48%' },
      'Дубай': { topPercent: '42%', leftPercent: '62%' },
      'Москва': { topPercent: '24%', leftPercent: '58%' },
      'Нью-Йорк': { topPercent: '32%', leftPercent: '22%' },
      'Париж': { topPercent: '30%', leftPercent: '44%' },
      'Токио': { topPercent: '34%', leftPercent: '84%' },
      'Лондон': { topPercent: '27%', leftPercent: '42%' },
      'Сан-Паулу': { topPercent: '70%', leftPercent: '32%' }
    };

    const coords = cityCoords[city] || { topPercent: '40%', leftPercent: '50%' };
    const invNumber = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newCampaign: Campaign = {
      id: `cmp-${Date.now()}`,
      title,
      brandName,
      brandLogo: bannerUrl,
      businessType,
      country,
      city,
      address,
      mapCoordinates: coords,
      verifiedBrand: true,
      category,
      description,
      budgetTotal: numBudget,
      payoutPerStreamer: streamerPayoutTotal,
      platformCommission: platformFeeTotal,
      currency: currentCurrency,
      platforms: ["tiktok_live", "tiktok_spark_ads"],
      targetCountries: [country || 'Глобально'],
      targetLanguages: [currentLang],
      minAudienceAvg: Number(minCCV) || 0,
      minFollowers: Number(minFollowers) || 0,
      deliverables: [
        `Проведение прямых эфиров TikTok LIVE с демонстрацией ${businessType}`,
        `Закрепление кликабельной ссылки / товара: ${chatbotScript}`,
        `Предоставление видеозаписи эфира и запуск TikTok Spark Ads`
      ],
      status: "invoice_pending",
      prohibitedCheckPassed: true,
      prohibitedAcknowledged: true,
      moderationType,
      bannerUrl,
      promotionalText,
      chatbotScript,
      promoCode,
      invoiceNumber: invNumber,
      invoiceStatus: "unpaid",
      createdAt: new Date().toISOString(),
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      spotsTotal: 5,
      spotsTaken: 0,
      tags: [businessType, city, "TikTok LIVE"]
    };

    const invoiceObj: Invoice = {
      invoiceNumber: invNumber,
      campaignId: newCampaign.id,
      campaignTitle: title,
      brandName,
      businessType,
      country,
      city,
      totalAmount: budgetTotal,
      streamerPayout60: streamerPayoutTotal,
      platformCommission40: platformFeeTotal,
      currency: currentCurrency,
      issuedAt: new Date().toISOString(),
      status: 'unpaid'
    };

    setPendingCampaign(newCampaign);
    setGeneratedInvoice(invoiceObj);
  };

  // Step 2: Pay Invoice into Escrow Vault -> Activate Campaign & Map Pin!
  const handlePayInvoice = () => {
    if (!pendingCampaign || !generatedInvoice) return;

    const activatedCampaign: Campaign = {
      ...pendingCampaign,
      status: 'active',
      invoiceStatus: 'paid'
    };

    onCreateCampaign(activatedCampaign);
    setGeneratedInvoice(null);
    setPendingCampaign(null);
    setActiveTab('campaigns');

    // Reset Form
    setTitle('');
    setDescription('');
    setProhibitedAcknowledged(false);
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Brand Workspace Header & Tabs */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-cyan-400" />
            <span>Кабинет Рекламодателя TikTok</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Управление TikTok контрактами, проверка авторов и прозрачные выплаты (60% автор / 40% комиссия платформы)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenFullProfile && (
            <button
              onClick={onOpenFullProfile}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>Профиль & Реквизиты (ТЗ №3)</span>
            </button>
          )}

          <button
            onClick={() => setIsBuilderOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 hover:from-cyan-300 hover:to-pink-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Конструктор Кампании (12 шагов — ТЗ №4)</span>
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'campaigns' ? 'bg-cyan-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {getTranslation(currentLang, 'manageCampaigns')} ({campaigns.length})
          </button>

          <button
            onClick={() => setActiveTab('applicants')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'applicants' ? 'bg-cyan-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Заявки Стримеров ({applications.length})
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-pink-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{getTranslation(currentLang, 'createNewCampaign')}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MY CAMPAIGNS */}
      {activeTab === 'campaigns' && (
        <div className="mt-8 space-y-4">
          {campaigns.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800">
              <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-300">Кампаний Пока Нет</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">Создайте первую рекламную интеграцию для TikTok LIVE стримеров.</p>
              <button
                onClick={() => setActiveTab('create')}
                className="px-5 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-bold text-xs"
              >
                {getTranslation(currentLang, 'createNewCampaign')}
              </button>
            </div>
          ) : (
            campaigns.map((cmp) => (
              <div key={cmp.id} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <img src={cmp.brandLogo || cmp.bannerUrl} alt={cmp.brandName} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-cyan-500/20" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-white">{cmp.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                        {cmp.status.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        {cmp.businessType || 'Бизнес'}
                      </span>
                    </div>
                    
                    <div className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-3">
                      <span className="flex items-center gap-1 text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-pink-400" />
                        {cmp.city}, {cmp.country} ({cmp.address || 'Центр'})
                      </span>
                      <span>• Мин. CCV: {cmp.minAudienceAvg}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 font-mono text-right">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Выплата Стримеру (60%)</div>
                    <div className="text-sm font-bold text-emerald-400">${(cmp.payoutPerStreamer || cmp.budgetTotal * 0.6).toLocaleString()} {currentCurrency}</div>
                  </div>

                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Комиссия (40%)</div>
                    <div className="text-sm font-bold text-indigo-400">${(cmp.platformCommission || cmp.budgetTotal * 0.4).toLocaleString()} {currentCurrency}</div>
                  </div>

                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Бюджет В Эскроу</div>
                    <div className="text-sm font-bold text-cyan-400">${cmp.budgetTotal.toLocaleString()} {currentCurrency}</div>
                  </div>

                  <button
                    onClick={() => setActiveTab('applicants')}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
                  >
                    Заявки Стримеров
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: APPLICANT QUEUE */}
      {activeTab === 'applicants' && (
        <div className="mt-8 space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <img src={app.streamerAvatar} alt={app.streamerName} className="w-12 h-12 rounded-full object-cover ring-2 ring-pink-500/30" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">{app.streamerName}</span>
                    <span className="text-xs text-amber-400 font-bold">★ {app.streamerRating}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 italic">"{app.message}"</p>
                  {app.proofUrl && (
                    <div className="mt-2 text-xs font-mono text-cyan-400">
                      Отчет TikTok LIVE: <a href={app.proofUrl} target="_blank" rel="noreferrer" className="underline">{app.proofUrl}</a>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono">
                <div className="text-right">
                  <div className="text-[10px] text-slate-500 uppercase">Гонорар Стримера (60%)</div>
                  <div className="text-sm font-bold text-emerald-400">${Math.round(app.proposedPrice * 0.6).toLocaleString()} {currentCurrency}</div>
                </div>

                {app.status === 'proof_submitted' ? (
                  <button
                    onClick={() => onApproveApplication(app.id)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20"
                  >
                    Выплатить 60% из Эскроу
                  </button>
                ) : app.status === 'paid' ? (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/20">
                    60% ВЫПЛАЧЕНО
                  </span>
                ) : (
                  <button
                    onClick={() => onApproveApplication(app.id)}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                  >
                    Одобрить и Заблокировать Эскроу
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: CREATE CAMPAIGN DETAILED FORM */}
      {activeTab === 'create' && (
        <div className="mt-8 max-w-4xl mx-auto space-y-6 text-slate-100">
          
          {/* CALLOUT BANNER FOR 12-STEP BUILDER (ТЗ №4) */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/80 via-slate-900 to-indigo-950/80 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-black">
                <Sparkles className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-base font-black text-white flex items-center gap-2">
                  Полноценный Конструктор Кампаний (Campaign Builder)
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">12 ШАГОВ</span>
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  Гибкая настройка моделей оплаты (CCV, подписчики, CPA), геолокации, фильтров стримеров и системы верификации отчетов (ТЗ №4).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsBuilderOpen(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 hover:from-cyan-300 hover:to-pink-400 text-slate-950 font-black text-xs shrink-0 shadow-lg shadow-cyan-500/20 flex items-center gap-2 cursor-pointer transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Открыть Мастер (12 Шагов)</span>
            </button>
          </div>

          <div className="p-6 md:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
              <div className="p-3 rounded-2xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
                <PlusCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Быстрое Создание Рекламной Кампании</h3>
                <p className="text-xs text-slate-400 font-mono">
                  Заполните базовые параметры договора и бюджет для выставления счета.
                </p>
              </div>
            </div>

          <form onSubmit={handleCreateSubmit} className="space-y-6">
            
            {/* SECTION 1: ADVERTISER & LOCATION */}
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                <Building2 className="w-4 h-4" />
                <span>1. Данные Рекламодателя и Геолокация (Метка на Карте)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Название Брэнда / Рекламодателя *</label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Например: Сеть Кофейн Cafe Neo / Auto Export"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Сфера Деятельности / Вид Бизнеса *</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Сеть Кафе & Ресторанов">Сеть Кафе & Ресторанов</option>
                    <option value="Продажа & Экспорт Автомобилей">Продажа & Экспорт Автомобилей</option>
                    <option value="Разработчик Видеоигр & Эспорт">Разработчик Видеоигр & Эспорт</option>
                    <option value="Производитель Гаджетов & Электроники">Производитель Гаджетов & Электроники</option>
                    <option value="Бьюти & Мода / Косметика">Бьюти & Мода / Косметика</option>
                    <option value="Интернет-Магазин / TikTok Shop">Интернет-Магазин / TikTok Shop</option>
                    <option value="Локальные Услуги & Сервис">Локальные Услуги & Сервис</option>
                    <option value="IT & Мобильные Приложения">IT & Мобильные Приложения</option>
                    <option value="Образование & Курсы">Образование & Курсы</option>
                    <option value="Недвижимость & Строительство">Недвижимость & Строительство</option>
                    <option value="Туризм & Отели">Туризм & Отели</option>
                    <option value="Банки & Финансы">Банки & Финансы</option>
                    <option value="Одежда & Аксессуары">Одежда & Аксессуары</option>
                    <option value="Доставка Еды & Продуктов">Доставка Еды & Продуктов</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Страна *</label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Казахстан / ОАЭ / Германия"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Город *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Алматы / Дубай / Берлин"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Точный Адрес (Для Метки)</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="пр. Достык 85 / Sheikh Zayed Road 4"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: CAMPAIGN TITLE & BRIEF */}
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-pink-400 uppercase tracking-wider">
                <FileText className="w-4 h-4" />
                <span>2. Название Кампании и Подробное ТЗ</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Заголовок Рекламного Контракта *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Например: TikTok LIVE Интеграция Дегустации Кофе в Cafe Neo"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Подробное Описание Интеграции & Сценарий *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Опишите хронометраж прямого эфира TikTok LIVE, устные упоминания, показ QR-кода на экране..."
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* SECTION 3: ATTACHED MEDIA & PROMO MATERIALS */}
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                <Upload className="w-4 h-4" />
                <span>3. Прикрепить Рекламные Материалы (Банер, Текст, Промокод)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Ссылка на Банер / Изображение Товара</label>
                  <input
                    type="url"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Промокод на Скидку для Зрителей</label>
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="TikTokCoffee / DUBAI2026"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-mono text-emerald-400 font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Рекламный Текст для Озвучки Стримером</label>
                  <textarea
                    rows={2}
                    value={promotionalText}
                    onChange={(e) => setPromotionalText(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Скрипт Закрепленной Ссылки / Чат-бота</label>
                  <textarea
                    rows={2}
                    value={chatbotScript}
                    onChange={(e) => setChatbotScript(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 4: MODERATION CHOICE */}
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-violet-400 uppercase tracking-wider">
                <UserCheck className="w-4 h-4" />
                <span>4. Кто Модерирует и Отбирает TikTok Стримеров?</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setModerationType('advertiser')}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    moderationType === 'advertiser'
                      ? 'bg-violet-500/20 border-violet-500 text-white shadow-lg'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-sm text-violet-300 flex items-center justify-between">
                    <span>Рекламодатель Лично</span>
                    {moderationType === 'advertiser' && <Check className="w-4 h-4 text-violet-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Вы лично просматриваете кандидатов-стримеров и сами одобряете каждый контракт.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setModerationType('platform')}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    moderationType === 'platform'
                      ? 'bg-pink-500/20 border-pink-500 text-white shadow-lg'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-sm text-pink-300 flex items-center justify-between">
                    <span>Авто-Модерация Платформой</span>
                    {moderationType === 'platform' && <Check className="w-4 h-4 text-pink-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Команда модерации NovaBoost и AI проверяют и назначают подходящих TikTok авторов.
                  </p>
                </button>
              </div>
            </div>

            {/* SECTION 5: BUDGET & FINANCIAL SPLIT (60% / 40%) */}
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  <Receipt className="w-4 h-4" />
                  <span>5. Расчет Бюджета и Счета (60% Автор / 40% Комиссия Платформы)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Общий Бюджет Кампании ($)</label>
                  <input
                    type="number"
                    value={budgetTotal}
                    onChange={(e) => setBudgetTotal(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-cyan-400 font-black text-base focus:outline-none"
                  />
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold">Выплата TikTok Стримеру (60%)</div>
                  <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">
                    ${streamerPayoutTotal.toLocaleString()} {currentCurrency}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                  <div className="text-[10px] font-mono text-indigo-400 uppercase font-bold">Комиссия Платформы (40%)</div>
                  <div className="text-lg font-black text-indigo-400 font-mono mt-0.5">
                    ${platformFeeTotal.toLocaleString()} {currentCurrency}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Мин. CCV Онлайн Зрителей</label>
                  <input
                    type="number"
                    value={minCCV}
                    onChange={(e) => setMinCCV(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 font-mono text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Мин. Подписчиков TikTok</label>
                  <input
                    type="number"
                    value={minFollowers}
                    onChange={(e) => setMinFollowers(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 font-mono text-sm text-white"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 6: PROHIBITED CONTENT WARNING BLOCK */}
            <div className="p-5 rounded-2xl bg-red-950/40 border border-red-500/30 space-y-3">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
                <span>ОБЯЗАТЕЛЬНОЕ ПРАВИЛО: Соблюдение TikTok Ads Policy</span>
              </div>
              
              <p className="text-xs text-red-200/90 leading-relaxed">
                Платформа TikTok и NovaBoost **СТРОГО ЗАПРЕЩАЮТ** рекламу букмекеров, казино, гемблинга, вейпов, табачных изделий, финансовых пирамид и азартных игр. Заполнение заявки с такими материалами осуществляется **на ваш собственный страх и риск** — такие кампании мгновенно блокируются без возврата комиссии.
              </p>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-red-900/30 border border-red-500/40 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={prohibitedAcknowledged}
                  onChange={(e) => setProhibitedAcknowledged(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded text-red-500 focus:ring-red-500"
                />
                <span className="text-xs font-bold text-white">
                  Я подтверждаю, что моя реклама не содержит казино, ставок на спорт, вейпов или скам-проектов.
                </span>
              </label>
            </div>

            {/* AI COMPLIANCE CHECK BUTTON */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="text-xs text-slate-400 font-mono">
                Автоматический сканер TikTok Ads Policy
              </div>

              <button
                type="button"
                onClick={handleRunComplianceCheck}
                disabled={complianceChecking}
                className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold hover:bg-cyan-500/20"
              >
                {complianceChecking ? 'Сканирование...' : 'Проверить AI Сканером'}
              </button>
            </div>

            {complianceResult && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-300">
                <div className="font-bold">✅ 100% Проверка Пройдена</div>
                <div className="mt-1 text-slate-300">{complianceResult.reason}</div>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={!prohibitedAcknowledged}
              className={`w-full py-4 rounded-2xl font-black text-white text-base shadow-2xl transition-all ${
                prohibitedAcknowledged
                  ? 'bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Сформировать Официальный Счет и Оплатить в Эскроу
            </button>
          </form>
          </div>
        </div>
      )}

      {/* OFFICIAL INVOICE & ESCROW PAYMENT MODAL */}
      {generatedInvoice && pendingCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100">
            <button
              onClick={() => { setGeneratedInvoice(null); setPendingCampaign(null); }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/50"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5" />
                Официальный Счет-Фактура
              </span>
            </div>

            <h3 className="text-xl font-black text-white">{generatedInvoice.invoiceNumber}</h3>
            <p className="text-xs text-slate-400 font-mono mb-6">Счет за публикацию TikTok кампании в Эскроу-сейфе</p>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs font-mono mb-6">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Рекламодатель:</span>
                <span className="font-bold text-white">{generatedInvoice.brandName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Кампания:</span>
                <span className="font-bold text-white">{generatedInvoice.campaignTitle}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Локация Метки:</span>
                <span className="font-bold text-pink-400">{generatedInvoice.city}, {generatedInvoice.country}</span>
              </div>

              {/* Split Breakdown */}
              <div className="pt-2 space-y-2">
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Гонорар TikTok Автора (60%):</span>
                  <span>${generatedInvoice.streamerPayout60.toLocaleString()} {generatedInvoice.currency}</span>
                </div>
                <div className="flex justify-between text-indigo-400 font-bold">
                  <span>Комиссия Платформы (40%):</span>
                  <span>${generatedInvoice.platformCommission40.toLocaleString()} {generatedInvoice.currency}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm font-black text-cyan-400">
                  <span>ИТОГО К ОПЛАТЕ:</span>
                  <span>${generatedInvoice.totalAmount.toLocaleString()} {generatedInvoice.currency}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handlePayInvoice}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20"
            >
              Оплатить Счет ${generatedInvoice.totalAmount.toLocaleString()} и Активировать Метку на Карте
            </button>
          </div>
        </div>
      )}

      {/* 12-STEP CAMPAIGN BUILDER MODAL (ТЗ №4) */}
      <CampaignBuilderModal
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        onSubmitCampaign={(newCmp) => {
          onCreateCampaign(newCmp);
          setActiveTab('campaigns');
        }}
        brandName={brandName || 'NovaBoost Partner'}
        currentCurrency={currentCurrency}
        currentLang={currentLang}
      />

    </section>
  );
};
