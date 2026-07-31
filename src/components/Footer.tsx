import React from 'react';
import { Zap, Globe, ShieldCheck, Lock } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGES, getTranslation } from '../i18n/translations';

interface FooterProps {
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  onOpenStaffVacancies?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ currentLang, onLangChange, onOpenStaffVacancies }) => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 pt-16 pb-12 text-slate-400 text-xs font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 p-0.5">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-cyan-400" />
                </div>
              </div>
              <span className="font-extrabold text-lg text-white tracking-tight">NovaBoost</span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              {getTranslation(currentLang, 'footerDesc')}
            </p>
            <div className="text-cyan-400 font-bold">ad.novaboost.club</div>
          </div>

          {/* Platform Links */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 font-sans">Маркетплейс</div>
            <div><a href="#campaigns" className="hover:text-white transition-colors">{getTranslation(currentLang, 'exploreCampaigns')}</a></div>
            <div><a href="#aimatch" className="hover:text-white transition-colors">{getTranslation(currentLang, 'aiBrandMatch')}</a></div>
            <div><a href="#escrow" className="hover:text-white transition-colors">{getTranslation(currentLang, 'escrowSecured')}</a></div>
            <div><a href="#global" className="hover:text-white transition-colors">{getTranslation(currentLang, 'globalMap')}</a></div>
            {onOpenStaffVacancies && (
              <div>
                <button
                  onClick={onOpenStaffVacancies}
                  className="text-amber-400 hover:text-amber-300 font-bold transition-colors underline text-left"
                >
                  Вакансии & Команда NovaBoost
                </button>
              </div>
            )}
          </div>

          {/* Supported Languages */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 font-sans">Выбор Языка</div>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              {LANGUAGES.slice(0, 8).map(l => (
                <button
                  key={l.code}
                  onClick={() => onLangChange(l.code)}
                  className={`text-left hover:text-cyan-400 transition-colors flex items-center gap-1 ${currentLang === l.code ? 'text-cyan-400 font-bold' : ''}`}
                >
                  <span>{l.flag}</span>
                  <span>{l.nativeName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Compliance & Safety */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 font-sans">Безопасность и Стандарты</div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Защита от Казино и Скама</span>
              </div>
              <div>Автоматический модерационный фильтр 24/7.</div>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>© 2026 NovaBoost Brand Connect (ad.novaboost.club). Все права защищены.</div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-300">Политика Конфиденциальности</a>
            <a href="#" className="hover:text-slate-300">Правила Эскроу</a>
            <a href="#" className="hover:text-slate-300">API Разработчикам</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
