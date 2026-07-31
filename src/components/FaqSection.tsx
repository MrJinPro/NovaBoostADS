import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ShieldCheck } from 'lucide-react';
import { LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface FaqSectionProps {
  currentLang: LanguageCode;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ currentLang }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: "Является ли NovaBoost Brand Connect фриланс-биржей?",
      a: "Нет. NovaBoost — это специализированный Маркетплейс рекламных интеграций, созданный специально для стримеров, киберспортивных команд, разработчиков игр и маркетинговых агентств. Платформа содержит Эскроу-сейфы, автоматическую проверку VOD-ссылок и аналитику CCV."
    },
    {
      q: "Как работает движок AI Brand Match?",
      a: "Наш AI-алгоритм анализирует категории трансляций стримера, пиковое число зрителей (CCV), геолокацию аудитории и вовлеченность чата, после чего мгновенно подбирает рекламные кампании с наибольшим коэффициентом конверсии."
    },
    {
      q: "Как Эскроу-сейф защищает бренды и стримеров?",
      a: "Рекламодатель вносит бюджет кампании в Эскроу-сейф до запуска. Стример проводит эфир, зная, что гонорар на 100% зарезервирован. Средства автоматически перечисляются создателю после предоставления VOD-подтверждения."
    },
    {
      q: "Какие рекламные категории строго запрещены?",
      a: "NovaBoost строго соблюдает правила Twitch, YouTube, TikTok и законы о рекламе. Казино, гемблинг, ставки, вейпы, финансовые пирамиды, 18+ контент и неофициальные токены заблокированы автоматически."
    },
    {
      q: "Как быстро выводятся заработанные средства?",
      a: "Выплаты обрабатываются мгновенно после одобрения VOD. Стримеры могут выводить гонорары на USDT (крипто), карты Visa/Mastercard/СБП, Wise или банковские переводы."
    }
  ];

  return (
    <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400 mb-3">
          <HelpCircle className="w-4 h-4 text-cyan-400" />
          <span>{getTranslation(currentLang, 'faqSubtitle')}</span>
        </div>
        <h2 className="text-3xl font-extrabold text-white">{getTranslation(currentLang, 'faqTitle')}</h2>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-cyan-300"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-cyan-400' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
