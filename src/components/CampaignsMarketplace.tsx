import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  ShieldCheck, 
  Sparkles, 
  Globe, 
  CheckCircle2, 
  Clock, 
  Users, 
  DollarSign, 
  X, 
  ExternalLink, 
  Send,
  AlertCircle
} from 'lucide-react';
import { Campaign, LanguageCode, CurrencyCode, PlatformType } from '../types';
import { getTranslation } from '../i18n/translations';

interface CampaignsMarketplaceProps {
  campaigns: Campaign[];
  currentLang: LanguageCode;
  currentCurrency: CurrencyCode;
  onSelectCampaignForMatch: (campaign: Campaign) => void;
  onApplyToCampaign: (campaign: Campaign, message: string, proposedPrice: number) => void;
}

export const CampaignsMarketplace: React.FC<CampaignsMarketplaceProps> = ({
  campaigns,
  currentLang,
  currentCurrency,
  onSelectCampaignForMatch,
  onApplyToCampaign
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [activeModalCampaign, setActiveModalCampaign] = useState<Campaign | null>(null);

  // Application Drawer state inside modal
  const [pitchMessage, setPitchMessage] = useState('');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const categories = [
    { id: 'all', key: 'catAll' },
    { id: 'TikTok LIVE Gaming', key: 'catGaming' },
    { id: 'Гаджеты & TikTok Shop', key: 'catHardware' },
    { id: 'Аниме & Киберспорт', key: 'catRpg' },
    { id: 'Бьюти & Лайфстайл TikTok', key: 'catSaas' },
    { id: 'Обучение & Эксперты TikTok', key: 'catAnime' },
    { id: 'Сетапы TikTok Стримеров', key: 'catEquipment' }
  ];

  const platforms: { id: string; labelKey: string }[] = [
    { id: 'all', labelKey: 'platformAll' },
    { id: 'tiktok_live', labelKey: 'platformTwitch' },
    { id: 'tiktok_shop', labelKey: 'platformYoutube' },
    { id: 'tiktok_spark_ads', labelKey: 'platformTiktok' },
    { id: 'tiktok_video', labelKey: 'platformKick' }
  ];

  const filteredCampaigns = campaigns.filter(c => {
    const matchesSearch = 
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCat = selectedCategory === 'all' || c.category === selectedCategory;
    const matchesPlatform = selectedPlatform === 'all' || c.platforms.includes(selectedPlatform as PlatformType);
    const matchesVerified = !verifiedOnly || c.verifiedBrand;

    return matchesSearch && matchesCat && matchesPlatform && matchesVerified;
  });

  const handleOpenModal = (cmp: Campaign) => {
    setActiveModalCampaign(cmp);
    setCustomPrice(cmp.payoutPerStreamer);
    setPitchMessage('');
    setApplicationSubmitted(false);
  };

  const handleSubmitApp = () => {
    if (!activeModalCampaign) return;
    onApplyToCampaign(activeModalCampaign, pitchMessage, customPrice);
    setApplicationSubmitted(true);
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Search & Filter Header */}
      <div className="flex flex-col gap-6 bg-slate-900/60 p-6 rounded-3xl border border-slate-800 backdrop-blur-md shadow-2xl">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={getTranslation(currentLang, 'searchPlaceholder')}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950/80 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2.5 focus:outline-none"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {getTranslation(currentLang, cat.key)}
                </option>
              ))}
            </select>

            {/* Platform Pills */}
            <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              {platforms.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    selectedPlatform === p.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {getTranslation(currentLang, p.labelKey)}
                </button>
              ))}
            </div>

            {/* Verified Only Toggle */}
            <button
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${
                verifiedOnly
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-950/80 border-slate-800 text-slate-400'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>{getTranslation(currentLang, 'verifiedOnly')}</span>
            </button>
          </div>
        </div>

        {/* Prohibited Categories Notice Banner */}
        <div className="flex items-center gap-3 text-xs text-slate-400 bg-slate-950/60 px-4 py-2.5 rounded-xl border border-slate-800/80 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{getTranslation(currentLang, 'policyBanner')}</span>
        </div>
      </div>

      {/* Campaigns Grid */}
      {filteredCampaigns.length === 0 ? (
        <div className="mt-8 p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800/80 backdrop-blur-md">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-extrabold text-white">Кампаний пока нет</h3>
          <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
            Будьте первым рекламодателем! Зарегистрируйтесь на платформе и разместите рекламный контракт для TikTok стримеров прямо сейчас.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((cmp) => (
            <div
              key={cmp.id}
              className="group relative bg-slate-900/60 rounded-3xl border border-slate-800/90 p-6 hover:border-violet-500/40 hover:bg-slate-900/80 transition-all duration-300 shadow-xl hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                {/* Header: Brand info & Verified badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={cmp.brandLogo}
                      alt={cmp.brandName}
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-800 group-hover:ring-violet-500/50 transition-all"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white">{cmp.brandName}</span>
                        {cmp.verifiedBrand && (
                          <ShieldCheck className="w-4 h-4 text-cyan-400" title={getTranslation(currentLang, 'verifiedBrand')} />
                        )}
                      </div>
                      <span className="text-xs text-slate-400 font-mono">{cmp.category}</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {getTranslation(currentLang, 'escrowSecured')}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="mt-4 text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors leading-snug">
                  {cmp.title}
                </h3>
                <p className="mt-2 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {cmp.description}
                </p>

                {/* Platforms & Target Countries */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cmp.platforms.map(p => (
                    <span key={p} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950 text-slate-300 border border-slate-800 uppercase">
                      {p}
                    </span>
                  ))}
                  {cmp.targetCountries.map(c => (
                    <span key={c} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-300 border border-violet-500/20">
                      🌍 {c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Vault & Actions */}
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] text-slate-500 font-mono uppercase">{getTranslation(currentLang, 'payoutPerStreamer')}</div>
                  <div className="text-lg font-black text-emerald-400 font-mono">
                    ${cmp.payoutPerStreamer.toLocaleString()} {currentCurrency}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectCampaignForMatch(cmp)}
                    className="p-2.5 rounded-xl bg-slate-950 hover:bg-violet-950/60 border border-violet-500/30 text-cyan-400 hover:text-cyan-300 transition-colors"
                    title={getTranslation(currentLang, 'runAiFitScore')}
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleOpenModal(cmp)}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all"
                  >
                    {getTranslation(currentLang, 'viewDetails')}
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* CAMPAIGN DETAIL & APPLICATION MODAL */}
      {activeModalCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 relative shadow-2xl custom-scrollbar">
            
            <button
              onClick={() => setActiveModalCampaign(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <img
                src={activeModalCampaign.brandLogo}
                alt={activeModalCampaign.brandName}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-violet-500/40"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-white">{activeModalCampaign.brandName}</span>
                  {activeModalCampaign.verifiedBrand && <ShieldCheck className="w-5 h-5 text-cyan-400" />}
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">{activeModalCampaign.category}</div>
              </div>
            </div>

            <h2 className="mt-6 text-2xl font-extrabold text-white">
              {activeModalCampaign.title}
            </h2>

            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              {activeModalCampaign.description}
            </p>

            {/* Campaign Metrics */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 font-mono">
              <div>
                <div className="text-[10px] text-slate-500 uppercase">{getTranslation(currentLang, 'payoutPerStreamer')}</div>
                <div className="text-lg font-bold text-emerald-400">${activeModalCampaign.payoutPerStreamer.toLocaleString()} {currentCurrency}</div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 uppercase">{getTranslation(currentLang, 'campaignVault')}</div>
                <div className="text-lg font-bold text-cyan-400">${activeModalCampaign.budgetTotal.toLocaleString()} {currentCurrency}</div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 uppercase">{getTranslation(currentLang, 'minCcvRequired')}</div>
                <div className="text-lg font-bold text-white">{activeModalCampaign.minAudienceAvg}+ CCV</div>
              </div>
            </div>

            {/* Deliverables Checklist */}
            <div className="mt-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 font-mono">
                {getTranslation(currentLang, 'deliverableRequirements')}
              </h4>
              <div className="space-y-2">
                {activeModalCampaign.deliverables.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-200 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Application Drawer Form */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              {applicationSubmitted ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">{getTranslation(currentLang, 'appSubmittedSuccess')}</div>
                    <div>{getTranslation(currentLang, 'appSubmittedNote')}</div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-indigo-400" />
                    <span>{getTranslation(currentLang, 'applyToCampaignHeader')} ({activeModalCampaign.brandName})</span>
                  </h4>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      {getTranslation(currentLang, 'proposedPrice')} ({currentCurrency})
                    </label>
                    <input
                      type="number"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono text-emerald-400 font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      {getTranslation(currentLang, 'campaignBrief')}
                    </label>
                    <textarea
                      rows={3}
                      value={pitchMessage}
                      onChange={(e) => setPitchMessage(e.target.value)}
                      placeholder={getTranslation(currentLang, 'pitchMessagePlaceholder')}
                      className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => onSelectCampaignForMatch(activeModalCampaign)}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 text-cyan-300 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{getTranslation(currentLang, 'runAiFitScore')}</span>
                    </button>

                    <button
                      onClick={handleSubmitApp}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-lg shadow-indigo-600/30"
                    >
                      {getTranslation(currentLang, 'submitApplication')}
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
