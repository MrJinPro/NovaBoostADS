import React from 'react';
import { FileText, Lock, Tv, DollarSign, ShieldCheck, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface HowItWorksProps {
  currentLang: LanguageCode;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ currentLang }) => {
  const steps = [
    {
      num: "01",
      icon: FileText,
      title: getTranslation(currentLang, 'step1Title'),
      description: getTranslation(currentLang, 'step1Desc')
    },
    {
      num: "02",
      icon: Sparkles,
      title: getTranslation(currentLang, 'step2Title'),
      description: getTranslation(currentLang, 'step2Desc')
    },
    {
      num: "03",
      icon: Tv,
      title: getTranslation(currentLang, 'step3Title'),
      description: getTranslation(currentLang, 'step3Desc')
    },
    {
      num: "04",
      icon: DollarSign,
      title: getTranslation(currentLang, 'step4Title'),
      description: getTranslation(currentLang, 'step4Desc')
    }
  ];

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-mono text-cyan-300 mb-3">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>{getTranslation(currentLang, 'escrowSecured')}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
          {getTranslation(currentLang, 'howItWorks')}
        </h2>
        <p className="mt-3 text-sm text-slate-400">
          {getTranslation(currentLang, 'howItWorksSub')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-md relative group hover:border-cyan-500/40 transition-all duration-300"
            >
              <div className="text-xs font-mono font-bold text-cyan-400 mb-4">{step.num}</div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
