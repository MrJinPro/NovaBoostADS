import React from 'react';
import { ShieldCheck, TrendingUp, Users, Zap, Award, Globe, DollarSign, CheckCircle2 } from 'lucide-react';
import { LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface ValuePropositionsProps {
  currentLang: LanguageCode;
}

export const ValuePropositions: React.FC<ValuePropositionsProps> = ({ currentLang }) => {
  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      
      {/* For Brands & Advertisers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-mono text-violet-300 mb-4">
            <span>{getTranslation(currentLang, 'brandBenefits')}</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white leading-tight">
            {getTranslation(currentLang, 'valuePropBrandTitle')}
          </h2>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            {getTranslation(currentLang, 'valuePropBrandSub')}
          </p>

          <div className="mt-6 space-y-3">
            {[
              "Автоматическая проверка ТЗ: Заслон казино, вейпам и скаму.",
              "Отслеживание CCV зрителей: Прямая аналитика аудитории в эфире.",
              "Мульти-платформенный охват: Twitch, YouTube LIVE, Kick, TikTok, Telegram.",
              "100% Защита Эскроу: Выплата производителю контента только по факту VOD."
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-md shadow-2xl relative">
          <div className="text-xs font-mono text-cyan-400 mb-2 uppercase">Аналитика Бренда</div>
          <div className="text-xl font-bold text-white mb-4">Кампании, Конверсии и Охват</div>
          
          <div className="grid grid-cols-2 gap-4 font-mono">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-500">СРЕДНИЙ ROAS</div>
              <div className="text-2xl font-black text-emerald-400">4.8x ROAS</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-500">ПЕРЕХОДОВ И КЛИКОВ</div>
              <div className="text-2xl font-black text-cyan-400">128,400+</div>
            </div>
          </div>
        </div>
      </div>

      {/* For Streamers & Creators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="order-2 lg:order-1 p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-md shadow-2xl">
          <div className="text-xs font-mono text-emerald-400 mb-2 uppercase">Кошелек Выплат</div>
          <div className="text-xl font-bold text-white mb-4">Мгновенный Вывод Средств</div>
          
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">USDT Крипто Сейф</span>
              <span className="text-emerald-400 font-bold">$4,200.00 • Мгновенно</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Stripe Банковский Перевод</span>
              <span className="text-emerald-400 font-bold">$2,500.00 • Выполнено</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Wise / СБП / Карта</span>
              <span className="text-emerald-400 font-bold">$1,800.00 • Выполнено</span>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300 mb-4">
            <span>{getTranslation(currentLang, 'streamerBenefits')}</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white leading-tight">
            {getTranslation(currentLang, 'valuePropStreamerTitle')}
          </h2>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            {getTranslation(currentLang, 'valuePropStreamerSub')}
          </p>

          <div className="mt-6 space-y-3">
            {[
              "Гарантия Эскроу: Бюджет замораживается до старта трансляции.",
              "Выплаты без Задержек: USDT, СБП, Wise, Карта, PayPal.",
              "AI Brand Match Engine: Персональные предложения под вашу нишу.",
              "Электронные Контракты: Прозрачные условия без скрытых сборов."
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
};
