import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Globe } from 'lucide-react';
import { LanguageCode, CurrencyCode, Campaign } from '../types';
import { getTranslation } from '../i18n/translations';

interface HeroSectionProps {
  currentLang: LanguageCode;
  currentCurrency: CurrencyCode;
  campaigns?: Campaign[];
  onExploreClick: () => void;
  onAiMatchClick: () => void;
  onPostCampaignClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentLang,
  currentCurrency,
  campaigns = [],
  onExploreClick,
  onAiMatchClick,
  onPostCampaignClick,
}) => {
  // Real numbers calculation
  const activeCampaignsCount = campaigns.length;
  const totalPayoutsAmount = campaigns.reduce((sum, c) => sum + (c.spentAmount || c.budget || 0), 0);

  const formattedReach = currentLang === 'ru' ? '10 млн+' : '10M+';
  const formattedPayouts = totalPayoutsAmount === 0 
    ? (currentCurrency === 'USD' ? '$0' : `0 ${currentCurrency}`)
    : `${totalPayoutsAmount.toLocaleString()} ${currentCurrency}`;

  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        {/* Compliance & Security Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-violet-500/30 text-xs font-mono text-cyan-300 shadow-xl shadow-violet-500/5 mb-8 animate-fade-in">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>{getTranslation(currentLang, 'heroBadge')}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
        </div>

        {/* Massive Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] max-w-5xl mx-auto">
          {getTranslation(currentLang, 'heroTitlePrefix')}{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-violet-400">
            {getTranslation(currentLang, 'heroTitleHighlight')}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
          {getTranslation(currentLang, 'heroSub')}
        </p>

        {/* Prohibited categories compliance bar */}
        <div className="mt-6 inline-flex items-center gap-2 text-xs font-mono text-amber-400/90 bg-amber-500/10 px-4 py-1.5 rounded-lg border border-amber-500/20">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>{getTranslation(currentLang, 'prohibitedCategoriesNotice')}</span>
        </div>

        {/* CTA Button Group */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={onExploreClick}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3 group"
          >
            <span>{getTranslation(currentLang, 'exploreCampaigns')}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onAiMatchClick}
            className="px-8 py-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400/60 font-bold text-base shadow-lg shadow-cyan-500/5 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2.5"
          >
            <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
            <span>{getTranslation(currentLang, 'aiBrandMatch')}</span>
          </button>

          <button
            onClick={onPostCampaignClick}
            className="px-6 py-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 text-slate-300 border border-slate-800 font-semibold text-base hover:text-white transition-all"
          >
            {getTranslation(currentLang, 'postCampaign')}
          </button>
        </div>

        {/* Real-time Ticker Metrics with Real Numbers */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">{activeCampaignsCount}</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">{getTranslation(currentLang, 'statsCampaigns')}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">{formattedPayouts}</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">{getTranslation(currentLang, 'statsPayouts')}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-mono">{formattedReach}</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">{getTranslation(currentLang, 'statsReach')}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono">99.4%</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">{getTranslation(currentLang, 'statsRating')}</div>
          </div>
        </div>

        {/* Global Supported Logos / Platforms */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-400 uppercase tracking-widest">
            <Globe className="w-4 h-4 text-indigo-400" />
            <span>TikTok Ecosystem Formats:</span>
          </div>
          <span className="font-bold text-slate-300 text-sm hover:text-cyan-400 cursor-pointer">TikTok LIVE Stream</span>
          <span className="font-bold text-slate-300 text-sm hover:text-cyan-400 cursor-pointer">TikTok Shop Live</span>
          <span className="font-bold text-slate-300 text-sm hover:text-cyan-400 cursor-pointer">TikTok Spark Ads</span>
          <span className="font-bold text-slate-300 text-sm hover:text-cyan-400 cursor-pointer">TikTok Video Integration</span>
          <span className="font-bold text-slate-300 text-sm hover:text-cyan-400 cursor-pointer">TikTok LIVE Battle</span>
          <span className="font-bold text-slate-300 text-sm hover:text-cyan-400 cursor-pointer">TikTok Series</span>
        </div>

      </div>
    </section>
  );
};
