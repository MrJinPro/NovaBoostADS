import React, { useState } from 'react';
import { Globe, ShieldCheck, Users, DollarSign, MapPin, Sparkles, Building2, ExternalLink } from 'lucide-react';
import { LanguageCode, CurrencyCode, Campaign } from '../types';
import { getTranslation } from '../i18n/translations';

interface GlobalCoverageMapProps {
  currentLang: LanguageCode;
  currentCurrency: CurrencyCode;
  campaigns?: Campaign[];
  onApplyCampaign?: (campaign: Campaign) => void;
}

interface RegionData {
  id: string;
  name: string;
  coordinates: { top: string; left: string };
  creators: number;
  activeCampaigns: number;
  budgetVault: number;
  topLanguages: string[];
}

export const GlobalCoverageMap: React.FC<GlobalCoverageMapProps> = ({
  currentLang,
  currentCurrency,
  campaigns = [],
  onApplyCampaign
}) => {
  const regions: RegionData[] = [
    {
      id: 'cis',
      name: 'СНГ (Алматы, Астана, Москва)',
      coordinates: { top: '35%', left: '68%' },
      creators: 28400,
      activeCampaigns: 640,
      budgetVault: 6800000,
      topLanguages: ['Русский', 'Казахский']
    },
    {
      id: 'eu',
      name: 'Европа (Берлин, Париж, Лондон)',
      coordinates: { top: '28%', left: '48%' },
      creators: 24200,
      activeCampaigns: 520,
      budgetVault: 5600000,
      topLanguages: ['Deutsch', 'English', 'Français']
    },
    {
      id: 'mena',
      name: 'Ближний Восток (Дубай, Эр-Рияд)',
      coordinates: { top: '42%', left: '62%' },
      creators: 18200,
      activeCampaigns: 390,
      budgetVault: 4900000,
      topLanguages: ['العربية', 'English']
    },
    {
      id: 'na',
      name: 'Северная Америка (Нью-Йорк)',
      coordinates: { top: '32%', left: '22%' },
      creators: 18400,
      activeCampaigns: 410,
      budgetVault: 4800000,
      topLanguages: ['English', 'Español']
    },
    {
      id: 'latam',
      name: 'Латинская Америка (Сан-Паулу)',
      coordinates: { top: '68%', left: '32%' },
      creators: 14800,
      activeCampaigns: 210,
      budgetVault: 1900000,
      topLanguages: ['Português', 'Español']
    },
    {
      id: 'apac',
      name: 'Азия (Токио, Сеул)',
      coordinates: { top: '36%', left: '84%' },
      creators: 29100,
      activeCampaigns: 380,
      budgetVault: 4200000,
      topLanguages: ['日本語', '한국어']
    }
  ];

  const [selectedRegion, setSelectedRegion] = useState<RegionData>(regions[0]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(campaigns[0] || null);

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-slate-900/60 rounded-3xl border border-slate-800 p-6 md:p-8 backdrop-blur-md shadow-2xl relative overflow-hidden">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-mono text-pink-400 mb-3">
            <Globe className="w-4 h-4 text-pink-400" />
            <span>Интерактивная Карта Рекламодателей NovaBoost</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            География Рекламных Мейкеров & Точечные Метки Брэндов
          </h2>
          <p className="mt-2 text-xs md:text-sm text-slate-400">
            Каждая созданная рекламодателем кампания отображается пином с точной геолокацией заведения, кафе, автосалона или головного офиса.
          </p>
        </div>

        {/* Interactive World Map Graphic Container */}
        <div className="mt-8 relative h-[420px] w-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
          
          {/* Subtle Map Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#33415515_1px,transparent_1px),linear-gradient(to_bottom,#33415515_1px,transparent_1px)] bg-[size:2.5rem_2.5rem]"></div>

          {/* Region Glowing Markers */}
          {regions.map((reg) => {
            const isSelected = selectedRegion.id === reg.id;
            return (
              <button
                key={reg.id}
                onClick={() => setSelectedRegion(reg)}
                style={{ top: reg.coordinates.top, left: reg.coordinates.left }}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 group ${
                  isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110 opacity-70'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    isSelected ? 'bg-cyan-500 text-slate-950 ring-4 ring-cyan-500/30' : 'bg-slate-900 text-cyan-400 border border-cyan-500/40'
                  }`}>
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Campaign Specific Advertiser Pins on the Map */}
          {campaigns.map((cmp) => {
            const isSelected = selectedCampaign?.id === cmp.id;
            const topPos = cmp.mapCoordinates?.topPercent || '40%';
            const leftPos = cmp.mapCoordinates?.leftPercent || '50%';

            return (
              <button
                key={cmp.id}
                onClick={() => setSelectedCampaign(cmp)}
                style={{ top: topPos, left: leftPos }}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 group z-30 ${
                  isSelected ? 'scale-125 z-40' : 'hover:scale-110'
                }`}
              >
                <div className="relative flex flex-col items-center">
                  <div className="relative">
                    <div className="absolute -inset-1 rounded-full bg-pink-500/40 animate-ping"></div>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-lg transition-all ${
                      isSelected ? 'bg-pink-500 text-slate-950 ring-4 ring-pink-500/40' : 'bg-slate-900 text-pink-400 border border-pink-500/50'
                    }`}>
                      <Building2 className="w-4 h-4" />
                    </div>
                  </div>

                  <span className={`mt-1 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-mono font-bold shadow-lg transition-all ${
                    isSelected ? 'bg-pink-500 text-slate-950' : 'bg-slate-900/90 text-pink-300 border border-slate-800'
                  }`}>
                    📍 {cmp.brandName} ({cmp.city || 'Локация'})
                  </span>
                </div>
              </button>
            );
          })}

        </div>

        {/* Selected Advertiser Pin Details Box */}
        {selectedCampaign ? (
          <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-pink-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img src={selectedCampaign.brandLogo || selectedCampaign.bannerUrl} alt={selectedCampaign.brandName} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-pink-500/40" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-white">{selectedCampaign.brandName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 text-[10px] font-mono font-bold border border-pink-500/30">
                    {selectedCampaign.businessType || 'Кафе / Брэнд'}
                  </span>
                </div>
                
                <h4 className="text-sm font-bold text-slate-200 mt-1">{selectedCampaign.title}</h4>
                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-pink-400" />
                  {selectedCampaign.address || 'Центральный Филиал'}, {selectedCampaign.city}, {selectedCampaign.country}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 font-mono">
              <div>
                <div className="text-[10px] text-slate-500 uppercase">Бюджет Кампании</div>
                <div className="text-base font-black text-cyan-400">${selectedCampaign.budgetTotal.toLocaleString()} {currentCurrency}</div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 uppercase">Гонорар Стримеру (60%)</div>
                <div className="text-base font-black text-emerald-400">${Math.round(selectedCampaign.budgetTotal * 0.6).toLocaleString()} {currentCurrency}</div>
              </div>

              {onApplyCampaign && (
                <button
                  onClick={() => onApplyCampaign(selectedCampaign)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-pink-500/20 flex items-center gap-1.5"
                >
                  <span>Подать Заявку Стримера</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 p-6 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center justify-between font-mono text-xs text-slate-400">
            <span>Выберите метку рекламодателя на карте для просмотра контракта</span>
            <span className="text-cyan-400 font-bold">{campaigns.length} Активных Пинов Рекламодателей</span>
          </div>
        )}

      </div>
    </section>
  );
};
